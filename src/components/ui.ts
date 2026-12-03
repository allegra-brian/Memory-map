/** Shared class strings so buttons and inputs look the same everywhere. */
const btn =
  'inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap';

export const ui = {
  btnPrimary: `${btn} h-9 px-3.5 bg-accent text-accent-ink hover:bg-accent-hover`,
  btnSecondary: `${btn} h-9 px-3.5 bg-raised text-ink hover:bg-hover`,
  btnGhost: `${btn} h-9 px-2.5 text-muted hover:bg-hover hover:text-ink`,
  btnDanger: `${btn} h-9 px-3.5 bg-raised text-danger hover:bg-hover`,
  iconBtn:
    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ink',
  input:
    'h-10 w-full min-w-0 rounded-lg border border-line bg-card px-3 text-[15px] text-ink placeholder:text-muted',
  card: 'rounded-xl bg-card shadow-card',
  link: 'font-semibold text-accent hover:underline underline-offset-2',
};
