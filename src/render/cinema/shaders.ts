const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
`;

const COMMON = `
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }
/** Rend leur vraie intensité aux flammes, fenêtres, pièces et astres, que la peinture arrête au blanc. */
vec3 intensify(vec3 c, float mean) {
  float top = max(c.r, max(c.g, c.b));
  float saturation = (top - min(c.r, min(c.g, c.b))) / max(top, 0.001);
  float light = luma(c);
  float glow = smoothstep(mean + 0.12, mean + 0.45, light) * smoothstep(0.35, 0.8, saturation) * 1.5;
  float blaze = smoothstep(min(max(0.72, mean + 0.25), 0.95), 1.05, light) * 0.9 * smoothstep(0.75, 0.35, mean);
  return c * (1.0 + glow + blaze);
}
/** Ce qu'une couleur peinte émet d'elle-même, en plus de la lumière qu'elle reçoit. */
vec3 emission(vec3 c, float mean) { return intensify(c, mean) - c; }
`;

/** Ce que voit le soleil : les parties claires du fond que rien ne cache. */
export const SHAFT_SOURCE = (flat: boolean): string => `${HEAD}${flat ? '#define FLAT\n' : ''}
uniform sampler2D uBack, uMid, uStage, uActors;
uniform vec2 uSun, uSize;
uniform float uMean;
out vec4 color;
${COMMON}
void main() {
  vec3 light = linear(textureLod(uBack, uv, 0.0).rgb);
  float near = exp(-length((uv - uSun) * uSize) / 110.0);
  float bright = smoothstep(uMean * 0.8, uMean * 0.8 + 0.5, luma(light));
  float open = 1.0;
#ifndef FLAT
  open = (1.0 - texture(uMid, uv).a) * (1.0 - texture(uStage, uv).a) * (1.0 - texture(uActors, uv).a);
#endif
  color = vec4(light * bright * (0.25 + near) * open, 1.0);
}`;

/** Étire cette lumière en rayons, depuis le soleil. */
export const SHAFTS = `${HEAD}
uniform sampler2D uSource;
uniform vec2 uSun;
uniform float uTime;
out vec4 color;
const int STEPS = 28;
void main() {
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + uTime * 7.13);
  vec2 stride = (uSun - uv) * 0.92 / float(STEPS);
  vec2 at = uv + stride * jitter;
  vec3 sum = vec3(0.0);
  float weight = 1.0;
  for (int i = 0; i < STEPS; i++) {
    sum += texture(uSource, at).rgb * weight;
    weight *= 0.955;
    at += stride;
  }
  color = vec4(sum / float(STEPS), 1.0);
}`;

/** Éclaire les plans peints et les assemble, du plus lointain au plus proche. */
export const LIGHTING = `${HEAD}
uniform sampler2D uBack, uMid, uStage, uActors, uFront, uEnv, uMatter, uShafts, uGlowing;
uniform vec2 uSize;
uniform vec2 uSun;
uniform vec3 uSunColor, uHaze, uWaterColor;
uniform vec2 uWater;
uniform vec4 uHero;
uniform float uScale, uGround, uCamera, uTime, uMean, uSunForce;
uniform float uRelief, uPolish, uFog, uRays;
uniform vec4 uSlide;
uniform float uDrop;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 velocity;
${COMMON}
const float PI = 3.14159265;

vec3 env(vec3 dir, float roughness) {
  return textureLod(uEnv, 0.5 + 0.5 * vec2(dir.x, dir.y) * 0.94, 1.0 + roughness * 4.0).rgb;
}

/** Couleur d'un plan, sans la transparence qui l'accompagne. */
vec3 paintOf(vec4 texel) { return linear(texel.rgb / max(texel.a, 0.004)); }

/** Pente d'un plan : ses bords s'arrondissent, ses traits se creusent. */
vec3 normalOf(sampler2D plane, float lod, float reach, float round, float carve) {
  vec2 step = reach / uSize;
  vec4 l = textureLod(plane, uv - vec2(step.x, 0.0), lod), r = textureLod(plane, uv + vec2(step.x, 0.0), lod);
  vec4 t = textureLod(plane, uv - vec2(0.0, step.y), lod), b = textureLod(plane, uv + vec2(0.0, step.y), lod);
  vec2 edge = vec2(l.a - r.a, t.a - b.a);
  vec2 tone = vec2(luma(l.rgb) - luma(r.rgb), luma(t.rgb) - luma(b.rgb));
  return normalize(vec3(-(edge * round + tone * carve), 1.0));
}

/** Lumière des flammes, de la lave et des pièces voisines, reprise de l'image précédente et reçue selon la pente. */
vec3 bounce(vec3 n) {
  vec2 step = 9.0 / uSize;
  vec3 here = texture(uGlowing, uv).rgb;
  vec2 toward = vec2(luma(texture(uGlowing, uv + vec2(step.x, 0.0)).rgb) - luma(texture(uGlowing, uv - vec2(step.x, 0.0)).rgb),
    luma(texture(uGlowing, uv + vec2(0.0, step.y)).rgb) - luma(texture(uGlowing, uv - vec2(0.0, step.y)).rgb));
  float facing = dot(n.xy, toward / (length(toward) + 0.02));
  return here / (1.0 + luma(here) * 2.0) * max(0.35 + 1.3 * facing, 0.0);
}

/** Matière physique : diffus tiré du ciel, soleil, reflet de Cook-Torrance et reflet du ciel. */
vec3 shade(vec3 albedo, vec3 n, float roughness, float metal, float strength) {
  vec3 view = vec3(0.0, 0.0, 1.0);
  vec2 away = (uSun - uv) * uSize / uSize.y;
  vec3 light = normalize(vec3(away * 1.6, 0.55));
  // Une surface face à nous garde exactement sa couleur peinte : seule son orientation l'éclaire ou l'assombrit
  vec3 facing = env(view, 1.0);
  vec3 around = clamp(env(n, 1.0) / max(facing, vec3(0.02)), 0.45, 2.0);
  vec3 diffuse = mix(vec3(1.0), around, strength);
  diffuse += uSunColor * (max(dot(n, light), 0.0) - light.z * 0.9) * uSunForce * strength * 1.2;
  diffuse = max(diffuse, vec3(0.3)) + bounce(n) * strength;

  vec3 f0 = mix(vec3(0.04), albedo, metal);
  vec3 h = normalize(light + view);
  float nl = max(dot(n, light), 0.0), nv = max(n.z, 0.05), nh = max(dot(n, h), 0.0), vh = max(dot(view, h), 0.0);
  float a = roughness * roughness;
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float k = (roughness + 1.0) * (roughness + 1.0) / 8.0;
  float visible = 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
  vec3 fresnel = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0);
  vec3 sun = uSunColor * uSunForce * (a2 / (PI * d * d)) * visible * fresnel * nl;
  vec3 grazing = f0 + (max(vec3(1.0 - roughness), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 sky = env(reflect(-view, n), roughness) * grazing;
  return albedo * diffuse * (1.0 - metal * 0.35) + (min(sun, vec3(3.0)) + sky) * strength;
}

/** Eau peinte : renvoie le ciel qui la surplombe, troublé par les vagues, et scintille sous le soleil. */
vec3 water(vec3 painted, vec2 p) {
  float height = uGround - p.y;
  float inside = step(uWater.y, height) * smoothstep(uWater.x + 1.0, uWater.x - 1.0, height);
  if (inside == 0.0) return painted;
  float same = smoothstep(0.2, 0.07, distance(painted, uWaterColor));
  float depth = uWater.x - height;
  vec2 wave = texture(uMatter, vec2((p.x + uCamera * 0.12) / 150.0 + uTime * 0.012, depth / 26.0 - uTime * 0.05)).rg - 0.5;
  vec2 swell = texture(uMatter, vec2((p.x + uCamera * 0.12) / 62.0 - uTime * 0.02, depth / 11.0 + uTime * 0.07)).rg - 0.5;
  vec2 ripple = wave + swell;
  vec2 mirror = vec2(p.x + ripple.x * (5.0 + depth * 0.7), uGround - uWater.x - depth * 1.9 - ripple.y * 9.0);
  vec3 sky = linear(textureLod(uBack, mirror / uSize, 1.6).rgb);
  float fresnel = mix(0.68, 0.3, clamp(depth / 40.0, 0.0, 1.0));
  float path = exp(-pow((p.x - uSun.x * uSize.x) / (16.0 + depth * 1.5), 2.0));
  float glint = smoothstep(0.1, 0.34, ripple.y + ripple.x * 0.4) * path * uSunForce;
  return mix(painted, mix(painted, sky, fresnel) + uSunColor * glint * 1.8, same * inside);
}

float hash(vec2 cell) { return fract(sin(dot(mod(cell, 289.0), vec2(12.9898, 78.233))) * 43758.5453); }
float cloud(vec2 at) {
  vec2 cell = floor(at), t = fract(at);
  t = t * t * (3.0 - 2.0 * t);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), t.x), mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), t.x), t.y);
}
float mistAt(vec2 p, float depth, float height) {
  vec2 at = vec2(p.x + uCamera * depth, p.y * 2.2);
  float drift = cloud(at / 150.0 + vec2(uTime * 0.03, 0.0)) * 0.6 + cloud(at / 62.0 - vec2(uTime * 0.05, 0.3)) * 0.4;
  return uFog * smoothstep(0.22, 0.75, drift) * exp(-max(uGround - p.y, 0.0) / height);
}

void main() {
  vec2 p = uv * uSize;
  vec3 facing = env(vec3(0.0, 0.0, 1.0), 1.0);
  vec3 ambience = facing / max(luma(facing), 0.02);
  vec3 air = mix(uHaze, facing, 0.35) + uSunColor * uSunForce * 0.22 * exp(-length((uSun - uv) * uSize) / 150.0);
  vec3 shafts = texture(uShafts, uv).rgb * uRays;

  // Fond : ciel, astres et monument
  vec3 scene = intensify(water(linear(textureLod(uBack, uv, 0.0).rgb), p), uMean);
  float disc = length((uSun - uv) * uSize);
  scene += uSunColor * uSunForce * uRays * (0.3 * exp(-disc / 20.0) + 0.09 * exp(-disc / 80.0));
  scene = mix(scene, air, mistAt(p, 0.1, 90.0));
  vec2 move = vec2(uSlide.x, 0.0);

  // Décor
  vec4 mid = texture(uMid, uv);
  if (mid.a > 0.003) {
    vec3 n = normalOf(uMid, 0.0, 1.4, 0.9, 0.9);
    vec3 lit = shade(water(paintOf(mid), p), n, 0.8, 0.0, 0.62);
    scene = mix(scene, lit + emission(paintOf(mid), uMean), mid.a);
    move = mix(move, vec2(uSlide.y, uDrop), mid.a);
  }
  // Ce qui passe devant le décor lui prend un peu de lumière
  scene *= 1.0 - 0.2 * textureLod(uActors, uv + vec2(-1.0, -2.0) / uSize, log2(uScale * 7.0)).a;
  scene = mix(scene, air, mistAt(p, 0.55, 42.0) * 0.8);
  scene += shafts;

  // Sol et plateformes
  vec4 stage = texture(uStage, uv);
  if (stage.a > 0.003) {
    float below = p.y - uGround;
    vec4 matter = texture(uMatter, vec2(p.x + uCamera, below) / 88.0);
    vec3 n = normalOf(uStage, 0.0, 1.1, 0.9, 0.45);
    n = normalize(vec3(n.xy + (matter.rg * 2.0 - 1.0) * uRelief, n.z));
    float roughness = mix(matter.a, matter.a * 0.45, uPolish);
    vec3 albedo = paintOf(stage);
    vec3 lit = shade(albedo, n, roughness, 0.0, 0.8);
    lit *= mix(1.0, 0.72 + matter.b * 0.56, uRelief * 0.6);

    // Ombre portée : la silhouette de chacun, couchée sur le sol à l'opposé du soleil, plus floue en s'éloignant
    float reach = max(below + 5.0, 0.0);
    float slant = clamp((uv.x - uSun.x) * 1.4, -0.9, 0.9);
    vec2 caster = vec2(p.x - reach * slant, uGround - 1.0 - reach * 1.25);
    float shadow = textureLod(uActors, caster / uSize, log2(uScale * (1.4 + reach * 0.16))).a * exp(-reach / 26.0) * step(-6.0, below);
    // Contact : ce qui touche une surface l'assombrit juste dessous
    float upward = 1.0 - texture(uStage, uv - vec2(0.0, 8.0) / uSize).a;
    float touch = textureLod(uActors, uv - vec2(0.0, 2.5) / uSize, log2(uScale * 3.5)).a * upward;
    lit *= 1.0 - 0.72 * max(shadow * (0.6 + 0.4 * uSunForce), touch);
    // Occlusion au pied des plateformes, sous leur rebord
    lit *= 1.0 - 0.16 * upward * smoothstep(0.0, 6.0, below);

    if (uPolish > 0.0 && below > -2.0) {
      vec2 mirror = vec2(p.x + (matter.r - 0.5) * 7.0 * (1.0 - uPolish), uGround - below * 1.05 - 1.0) / uSize;
      float blur = log2(1.0 + uScale * below * 0.09 * (1.3 - uPolish));
      vec4 above = textureLod(uActors, mirror, blur);
      vec4 behind = texture(uMid, mirror);
      vec4 beside = texture(uStage, mirror);
      vec3 seen = linear(textureLod(uBack, mirror, blur + 1.0).rgb);
      seen = mix(seen, paintOf(behind), behind.a);
      seen = mix(seen, paintOf(beside), beside.a);
      seen = mix(seen, paintOf(above), above.a);
      // Rasante près de l'horizon, la vue y rend le sol plus miroitant
      float fresnel = uPolish * (0.18 + 0.72 * exp(-max(below, 0.0) / 20.0)) * smoothstep(-2.0, 2.0, below);
      lit = mix(lit, seen, fresnel * exp(-max(below, 0.0) / 46.0));
    }
    scene = mix(scene, lit + emission(albedo, uMean) + shafts * 0.3, stage.a);
    move = mix(move, vec2(uSlide.z, uDrop), stage.a);
  }

  // Personnages, colosses et pièces
  vec4 actor = texture(uActors, uv);
  if (actor.a > 0.003) {
    vec3 albedo = paintOf(actor);
    vec3 broad = normalOf(uActors, log2(uScale * 2.6), 2.6, 1.5, 0.25);
    vec3 fine = normalOf(uActors, 0.0, 0.7, 0.25, 0.5);
    vec3 body = normalOf(uActors, log2(uScale * 9.0), 9.0, 1.3, 0.2);
    vec3 n = normalize(vec3(broad.xy + body.xy + fine.xy, 1.0));
    // L'or des écus est le seul métal
    float gold = smoothstep(0.75, 0.95, albedo.r) * smoothstep(0.1, 0.04, albedo.b) * smoothstep(0.35, 0.5, albedo.g) * smoothstep(0.9, 0.7, albedo.g / max(albedo.r, 0.01));
    vec3 lit = shade(albedo * mix(vec3(1.0), ambience, 0.16), n, mix(0.62, 0.24, gold), gold, 0.95);
    // Le soleil dans le dos souligne les contours
    float rim = pow(1.0 - n.z, 1.5) * max(dot(normalize(n.xy + 1e-4), normalize((uSun - uv) * uSize)), 0.0);
    lit += uSunColor * rim * uSunForce * 1.6;
    scene = mix(scene, lit + emission(albedo, uMean) * 0.6 + shafts * 0.25, actor.a);
    float hero = smoothstep(1.3, 0.8, length((p - uHero.xy) / vec2(20.0, 32.0)));
    move = mix(move, mix(vec2(uSlide.z, uDrop), uHero.zw, hero), actor.a);
  }

  // Premier plan, trop proche pour être net
  vec4 front = texture(uFront, uv);
  if (front.a > 0.003) {
    vec3 lit = paintOf(front) * mix(vec3(1.0), ambience, 0.12);
    scene = mix(scene, intensify(lit, uMean) + shafts * 0.12, front.a);
    move = mix(move, vec2(uSlide.w, uDrop), front.a);
  }
  color = vec4(scene, 1.0);
  velocity = vec4(move, 0.0, 1.0);
}`;

/** Version légère : l'image est peinte d'un bloc, on ne lui rend que ses lumières. */
export const FLAT_LIGHTING = `${HEAD}
uniform sampler2D uBack, uShafts;
uniform float uMean, uRays;
out vec4 color;
${COMMON}
void main() {
  color = vec4(intensify(linear(textureLod(uBack, uv, 0.0).rgb), uMean) + texture(uShafts, uv).rgb * uRays * 0.5, 1.0);
}`;

/** Anticrénelage temporel : fond chaque image dans la précédente, suivie dans son mouvement. */
export const TEMPORAL = `${HEAD}
uniform sampler2D uCurrent, uVelocity, uHistory;
uniform vec2 uPixel;
uniform float uMemory;
out vec4 color;
void main() {
  vec3 now = texture(uCurrent, uv).rgb;
  vec3 low = now, high = now;
  for (int i = 0; i < 4; i++) {
    vec2 side = i < 2 ? vec2(float(i * 2 - 1), 0.0) : vec2(0.0, float(i * 2 - 5));
    vec3 c = texture(uCurrent, uv + side * uPixel).rgb;
    low = min(low, c);
    high = max(high, c);
  }
  vec2 before = uv - texture(uVelocity, uv).rg;
  float known = step(0.0, before.x) * step(before.x, 1.0) * step(0.0, before.y) * step(before.y, 1.0);
  vec3 past = clamp(texture(uHistory, before).rgb, low, high);
  color = vec4(mix(now, past, uMemory * known), 1.0);
}`;

export const BLOOM_DOWN = `${HEAD}
uniform sampler2D uSource;
uniform vec2 uPixel;
uniform float uThreshold;
out vec4 color;
void main() {
  vec3 sum = texture(uSource, uv).rgb * 4.0;
  for (int i = 0; i < 4; i++) sum += texture(uSource, uv + (vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0) * uPixel).rgb;
  sum /= 8.0;
  float top = max(sum.r, max(sum.g, sum.b));
  color = vec4(sum * smoothstep(uThreshold, uThreshold + 0.6, top + 1e-4), 1.0);
}`;

export const BLOOM_UP = `${HEAD}
uniform sampler2D uWide, uSharp;
uniform vec2 uPixel;
out vec4 color;
void main() {
  vec3 sum = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) sum += texture(uWide, uv + vec2(x, y) * uPixel).rgb * float((2 - abs(x)) * (2 - abs(y)));
  color = vec4(texture(uSharp, uv).rgb + sum / 16.0 * 0.85, 1.0);
}`;

/** Flou de mouvement, éclat, tonalité film, puis textes et bulles, qui restent intacts. */
export const FINISH = `${HEAD}
uniform sampler2D uImage, uVelocity, uBloom, uOverlay;
uniform vec2 uSize;
uniform float uShutter, uGlow, uExposure, uContrast, uVignette, uTime;
out vec4 color;
${COMMON}
/** Khronos PBR Neutral : les couleurs peintes restent justes, seules les hautes lumières s'arrondissent. */
vec3 tone(vec3 c) {
  float peak = max(c.r, max(c.g, c.b));
  const float start = 0.76;
  if (peak < start) return c;
  float d = 1.0 - start;
  float squeezed = 1.0 - d * d / (peak + d - start);
  c *= squeezed / peak;
  return mix(c, vec3(squeezed), 1.0 - 1.0 / (0.15 * (peak - squeezed) + 1.0));
}
float grain(vec2 at) {
  vec3 p = fract(vec3(at.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
void main() {
  vec3 image = texture(uImage, uv).rgb;
  if (uShutter > 0.0) {
    vec2 blur = texture(uVelocity, uv).rg * uShutter;
    float span = length(blur * uSize);
    blur *= min(1.0, 14.0 / max(span, 0.001));
    if (span > 0.35) {
      float offset = grain(gl_FragCoord.xy + uTime * 60.0) - 0.5;
      for (int i = 1; i < 8; i++) image += texture(uImage, uv + blur * ((float(i) + offset) / 8.0 - 0.5)).rgb;
      image /= 8.0;
    }
  }
  image += texture(uBloom, uv).rgb * uGlow;
  image = tone(image * uExposure);
  vec3 shown = pow(max(image, 0.0), vec3(1.0 / 2.2));
  shown = mix(shown, shown * shown * (3.0 - 2.0 * shown), uContrast);
  // Ombres un peu froides, lumières un peu chaudes
  float light = luma(shown);
  shown += mix(vec3(-0.008, 0.0, 0.014), vec3(0.012, 0.004, -0.01), light) * min(uContrast * 2.0, 1.0);
  vec2 corner = (uv - 0.5) * vec2(1.05, 0.95);
  shown *= 1.0 - uVignette * smoothstep(0.12, 0.62, dot(corner, corner) * 1.3);
  shown += (grain(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.014;
  vec4 overlay = texture(uOverlay, uv);
  color = vec4(clamp(shown, 0.0, 1.0) * (1.0 - overlay.a) + overlay.rgb, 1.0);
}`;
