import type { LegendLevel } from '@/lib/legend';

const FILL: Record<LegendLevel, string> = {
  silver: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #C0C0C0 40%, #6E6E6E 100%)',
  gold: 'radial-gradient(circle at 35% 30%, #FFF4C2 0%, #E6C25A 35%, #8A6512 100%)',
  platinum: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #E5E4E2 40%, #8F8E8C 100%)',
  diamond: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #9BE7F5 40%, #3A8FA3 100%)',
};

/** Le disque d'un niveau. Décoratif : le nom du niveau est toujours écrit à côté. */
export const Disc = ({ level, className = 'size-10' }: { level: LegendLevel; className?: string }) => (
  <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center rounded-full ${className}`} style={{ background: FILL[level], printColorAdjust: 'exact' }}>
    <span className="size-1/4 rounded-full bg-black/85" />
  </span>
);
