export type GL = WebGL2RenderingContext;

const VERTEX = `#version 300 es
uniform float uFlip;
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  // L'origine des images est en haut à gauche, comme sur le canvas ; seule la dernière passe se retourne
  uv = vec2(p.x, mix(p.y, 1.0 - p.y, uFlip));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export type Value = number | readonly number[] | WebGLTexture;

/** Passe plein écran : un programme, ses textures et ses réglages. */
export class Pass {
  private program: WebGLProgram;
  private places = new Map<string, WebGLUniformLocation | null>();

  constructor(private gl: GL, fragment: string) {
    this.program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.program, shader);
    }
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(this.program)!.map((shader) => gl.getShaderInfoLog(shader));
      throw new Error(`Rendu impossible : ${[gl.getProgramInfoLog(this.program), ...logs].join('\n')}`);
    }
  }

  run(target: Target | undefined, values: Record<string, Value>): void {
    const { gl } = this;
    gl.useProgram(this.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
    gl.viewport(0, 0, target?.width ?? gl.drawingBufferWidth, target?.height ?? gl.drawingBufferHeight);
    gl.uniform1f(this.place('uFlip'), target ? 0 : 1);
    let unit = 0;
    for (const [name, value] of Object.entries(values)) {
      const place = this.place(name);
      if (!place) continue;
      if (typeof value === 'number') gl.uniform1f(place, value);
      else if (value instanceof WebGLTexture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value);
        gl.uniform1i(place, unit++);
      } else if (value.length === 2) gl.uniform2fv(place, value);
      else if (value.length === 3) gl.uniform3fv(place, value);
      else gl.uniform4fv(place, value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private place(name: string): WebGLUniformLocation | null {
    let place = this.places.get(name);
    if (place === undefined) this.places.set(name, (place = this.gl.getUniformLocation(this.program, name)));
    return place;
  }
}

export function createTexture(gl: GL, { mipmaps = false, repeat = false } = {}): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  return texture;
}

/** Image de travail à grande plage dynamique, à une ou plusieurs couches. */
export class Target {
  readonly frame: WebGLFramebuffer;
  readonly textures: WebGLTexture[];

  constructor(private gl: GL, readonly width: number, readonly height: number, layers = 1) {
    this.frame = gl.createFramebuffer()!;
    this.textures = Array.from({ length: layers }, () => createTexture(gl));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    this.textures.forEach((texture, i) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
    });
    gl.drawBuffers(this.textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Rendu impossible : pas de grande plage dynamique');
  }

  get texture(): WebGLTexture {
    return this.textures[0]!;
  }

  dispose(): void {
    this.gl.deleteFramebuffer(this.frame);
    for (const texture of this.textures) this.gl.deleteTexture(texture);
  }
}
