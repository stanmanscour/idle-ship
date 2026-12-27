/** Bouton plein écran, montré seulement là où la page y a droit : Safari le refuse sur iPhone, certaines pages intégrées aussi. */
export function bindFullscreen(button: HTMLElement): void {
  if (!document.fullscreenEnabled || matchMedia('(display-mode: standalone)').matches) return;
  button.hidden = false;
  const toggle = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    change.catch(() => {});
  };
  button.addEventListener('click', toggle);
  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'f' && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) toggle();
  });
  // Échap quitte aussi le plein écran, sans passer par le bouton
  const describe = () => {
    const full = document.fullscreenElement !== null;
    button.classList.toggle('full', full);
    button.setAttribute('aria-label', full ? 'Quitter le plein écran' : 'Plein écran');
  };
  document.addEventListener('fullscreenchange', describe);
  describe();
}
