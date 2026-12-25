const SUFFIXES = ['', ' K', ' M', ' Md', ' Bn', ' Bd', ' Tn', ' Td', ' Qa'];
const plain = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 3 });
const scientific = new Intl.NumberFormat('fr-FR', { notation: 'scientific', maximumFractionDigits: 2 });

/** Arrondit vers le bas : le montant affiché est toujours réellement dépensable. */
export function formatAmount(value: number): string {
  if (value < 10_000) return plain.format(Math.floor(value));
  const tier = Math.floor(Math.log10(value) / 3);
  const suffix = SUFFIXES[tier];
  if (suffix === undefined) return scientific.format(value);
  const scaled = value / 1000 ** tier;
  const step = scaled >= 100 ? 1 : scaled >= 10 ? 10 : 100;
  return short.format(Math.floor(scaled * step) / step) + suffix;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${Math.floor(seconds)} s`;
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}
