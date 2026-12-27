interface Game {
  /** Rien à mettre en pause tant que l'accueil est affiché. */
  allowed(): boolean;
  freeze(): void;
  resume(): void;
}

/** Pause : bouton ou touche P, puis un appui n'importe où, P, Espace, Entrée ou Échap pour reprendre. Rend la fenêtre, dont `open` dit si le jeu est figé. */
export function bindPause(game: Game): HTMLDialogElement {
  const dialog = document.querySelector<HTMLDialogElement>('#pause')!;
  const open = () => {
    if (dialog.open || !game.allowed()) return;
    dialog.showModal();
    game.freeze();
  };
  document.querySelector('#open-pause')!.addEventListener('click', open);
  dialog.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => game.resume());
  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (dialog.open) {
      if (!['p', ' ', 'enter'].includes(key)) return;
      event.preventDefault();
      dialog.close();
    } else if (key === 'p') open();
  });
  return dialog;
}
