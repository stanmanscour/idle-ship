const IOS_HOME_SCREEN = 'Sur iPhone\u00a0: ouvre le jeu dans Safari, touche Partager, puis «\u00a0Sur l’écran d’accueil\u00a0».';

/**
 * Bouton plein écran. Safari ne le permet pas sur iPhone, et une page intégrée peut se le voir refuser :
 * le jeu prend alors toute la page et range ses boutons.
 */
export function bindFullscreen(button: HTMLElement, game: HTMLElement, onChange: (immersive: boolean) => void, tell: (text: string) => void): void {
  const setImmersive = (immersive: boolean) => {
    game.classList.toggle('immersive', immersive);
    button.setAttribute('aria-label', immersive ? 'Quitter le plein écran' : 'Plein écran');
    button.setAttribute('aria-pressed', String(immersive));
    onChange(immersive);
  };

  button.addEventListener('click', async () => {
    if (game.classList.contains('immersive')) {
      setImmersive(false);
      if (document.fullscreenElement) await document.exitFullscreen();
      return;
    }
    setImmersive(true);
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      const embedded = window.self !== window.top;
      const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
      if (!embedded && !installed && /iPhone/.test(navigator.userAgent)) tell(IOS_HOME_SCREEN);
    }
  });

  // Échap et le geste du système quittent le plein écran sans passer par le bouton
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && game.classList.contains('immersive')) setImmersive(false);
  });
  button.setAttribute('aria-label', 'Plein écran');
}
