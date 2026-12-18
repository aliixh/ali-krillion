import { Tier, TIER_NAMES, TIER_POINTS, TIER_COLORS } from '@/lib/types';

interface Props {
  tier: Tier;
  points: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function TierBadge({ tier, points, size = 'md' }: Props) {
  const color = TIER_COLORS[tier];
  const isLegendary = tier === 5;

  const padding = size === 'sm' ? 'px-2 py-1' : size === 'lg' ? 'px-8 py-5' : 'px-4 py-3';
  const labelSize = size === 'sm' ? 'text-[8px]' : size === 'lg' ? 'text-xs' : 'text-[10px]';
  const scoreSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-4xl' : 'text-2xl';

  return (
    <div
      className={`inline-flex flex-col items-center gap-1 border-2 rounded-xl ${padding} ${isLegendary ? 'animate-pulse' : ''}`}
      style={{ borderColor: color, backgroundColor: color + '1A' }}
    >
      <span className={`font-pixel uppercase tracking-wide ${labelSize}`} style={{ color }}>
        {TIER_NAMES[tier]}
      </span>
      <span className={`font-pixel ${scoreSize}`} style={{ color }}>
        +{points}
      </span>
    </div>
  );
}
