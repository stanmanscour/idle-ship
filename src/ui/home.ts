const FADE_MS = 500;

/** Écran d'accueil. `started` se résout au premier appui sur « Démarrer », même si le jeu n'a pas fini de se préparer. */
export function openHome(): { started: Promise<void>; close(): void } {
  const home = document.querySelector<HTMLElement>('#home')!;
  const button = home.querySelector('button')!;
  button.focus({ preventScroll: true });
  const started = new Promise<void>((resolve) => {
    button.addEventListener('click', () => {
      button.disabled = true;
      resolve();
    }, { once: true });
  });
  return {
    started,
    close() {
      document.querySelector('#game')!.removeAttribute('inert');
      home.classList.add('leaving');
      setTimeout(() => home.remove(), FADE_MS);
    },
  };
}
