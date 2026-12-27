const DOUBLE_TAP_MS = 350;

/**
 * Empêche la page de zoomer, ce qui sortirait l'interface de l'écran. Safari sur iPhone ignore `user-scalable=no`
 * et ne suit pas toujours `touch-action` : on refuse aussi le geste lui-même.
 */
export function lockZoom(): void {
  const refuse = (event: Event) => {
    if (event.cancelable) event.preventDefault();
  };
  const active = { passive: false };

  // Pincement, version Safari puis version commune
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(type, refuse, active);
  document.addEventListener('touchmove', (event) => event.touches.length > 1 && refuse(event), active);

  // Double appui. Les boutons et les dialogues ont besoin de leur clic, même tapés très vite : `touch-action` s'en charge
  let lastTap = -Infinity;
  document.addEventListener('touchend', (event) => {
    const doubled = event.timeStamp - lastTap < DOUBLE_TAP_MS;
    lastTap = event.timeStamp;
    if (doubled && event.target instanceof Element && !event.target.closest('button, dialog')) refuse(event);
  }, active);

  // Pincement sur le pavé tactile d'un ordinateur
  document.addEventListener('wheel', (event) => event.ctrlKey && refuse(event), active);
}
