/**
 * Classes partagées de la refonte (en-tête, pied de page et pages publiques).
 * Boutons rouges : texte blanc en 19 px gras (« grand texte » WCAG) sur #FF0000 ;
 * les petits boutons utilisent le rouge appuyé (contraste 5,9:1).
 */
export const container = 'mx-auto w-full max-w-[1200px] px-4 md:px-8';
export const section = 'py-[72px] lg:py-28';

const btnBase =
  'inline-flex items-center justify-center gap-2.5 rounded-full border-2 font-bold no-underline transition-colors active:translate-y-px focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-white';

export const btnRed = `${btnBase} min-h-[52px] px-[26px] text-[1.1875rem] border-transparent bg-primary text-white hover:bg-primary-strong`;
export const btnRedSmall = `${btnBase} min-h-[42px] px-[18px] text-[0.9375rem] border-transparent bg-primary-strong text-white hover:bg-[hsl(0_100%_33%)]`;
export const btnOutline = `${btnBase} min-h-[52px] px-[26px] text-[1.1875rem] border-[#3A3A3A] text-white hover:border-white`;
export const btnOutlineSmall = `${btnBase} min-h-[42px] px-[18px] text-[0.9375rem] border-[#3A3A3A] text-white hover:border-white`;
export const btnOutlineLight = `${btnBase} min-h-[52px] px-[26px] text-[1.1875rem] border-white/40 text-white hover:border-white`;
export const btnWhite = `${btnBase} min-h-[52px] px-[26px] text-[1.1875rem] border-transparent bg-white text-black hover:bg-[#E6E6E6]`;

export const eyebrow = 'text-[0.8125rem] font-bold uppercase tracking-[0.16em] text-primary';
export const sectionTitle = 'mt-3 font-display text-[clamp(2rem,6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.01em]';
export const lead = 'mt-4 max-w-[60ch] text-[1.0625rem] text-text-2';
export const card = 'rounded-2xl border border-line bg-surface';
