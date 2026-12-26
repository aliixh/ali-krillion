import type { ReactNode } from 'react';
import { Tier, TIER_POINTS, TIER_COLORS, tierName, tierBlurb } from '@/lib/types';

const TIER_ICONS: Record<Tier, ReactNode> = {
  1: (
    // Crown — 3 spikes
    <svg viewBox="0 0 12 9" width="14" height="11" style={{ imageRendering: 'pixelated', display: 'block' }}>
      <rect x="0" y="1" width="2" height="5" fill="currentColor" />
      <rect x="5" y="0" width="2" height="6" fill="currentColor" />
      <rect x="10" y="1" width="2" height="5" fill="currentColor" />
      <rect x="0" y="6" width="12" height="3" fill="currentColor" />
    </svg>
  ),
  2: (
    // Music note
    <svg viewBox="0 0 9 11" width="10" height="12" style={{ imageRendering: 'pixelated', display: 'block' }}>
      <rect x="4" y="0" width="5" height="2" fill="currentColor" />
      <rect x="4" y="0" width="2" height="8" fill="currentColor" />
      <rect x="0" y="7" width="5" height="4" fill="currentColor" />
    </svg>
  ),
  3: (
    // Vinyl record
    <svg viewBox="0 0 11 11" width="12" height="12" style={{ imageRendering: 'pixelated', display: 'block' }}>
      <rect x="2" y="0" width="7" height="2" fill="currentColor" />
      <rect x="0" y="2" width="11" height="7" fill="currentColor" />
      <rect x="2" y="9" width="7" height="2" fill="currentColor" />
      <rect x="4" y="4" width="3" height="3" fill="#140A26" />
    </svg>
  ),
  4: (
    // Diamond
    <svg viewBox="0 0 11 11" width="12" height="12" style={{ imageRendering: 'pixelated', display: 'block' }}>
      <rect x="4" y="0" width="3" height="2" fill="currentColor" />
      <rect x="2" y="2" width="7" height="2" fill="currentColor" />
      <rect x="0" y="4" width="11" height="2" fill="currentColor" />
      <rect x="2" y="6" width="7" height="2" fill="currentColor" />
      <rect x="4" y="8" width="3" height="2" fill="currentColor" />
    </svg>
  ),
  5: (
    // 4-point star / sparkle
    <svg viewBox="0 0 11 11" width="12" height="12" style={{ imageRendering: 'pixelated', display: 'block' }}>
      <rect x="4" y="0" width="3" height="11" fill="currentColor" />
      <rect x="0" y="4" width="11" height="3" fill="currentColor" />
      <rect x="2" y="2" width="2" height="2" fill="currentColor" />
      <rect x="7" y="2" width="2" height="2" fill="currentColor" />
      <rect x="2" y="7" width="2" height="2" fill="currentColor" />
      <rect x="7" y="7" width="2" height="2" fill="currentColor" />
    </svg>
  ),
};

// Glow around the big badge after an answer: the rarer the tier, the bigger it is
const TIER_GLOW: Record<Tier, (color: string) => string> = {
  1: c => `0 0 8px 0 ${c}40`,
  2: c => `0 0 18px 2px ${c}66`,
  3: c => `0 0 34px 6px ${c}80`,
  4: c => `0 0 54px 12px ${c}99`,
  5: c => `0 0 30px 8px ${c}B3, 0 0 90px 26px ${c}99`,
};

interface Props {
  tier: Tier;
  points: number;
  size?: 'sm' | 'md' | 'lg';
  horizontal?: boolean;
  mode?: string;
}

export function TierIcon({ tier }: { tier: Tier }) {
  return <>{TIER_ICONS[tier]}</>;
}

export default function TierBadge({ tier, points, size = 'md', horizontal = false, mode }: Props) {
  const color = TIER_COLORS[tier];
  const isLegendary = tier === 5;

  if (horizontal) {
    return (
      <div
        className={`inline-flex items-center gap-2 ${isLegendary ? 'animate-pulse' : ''}`}
        style={{ color }}
      >
        <div style={{ transform: 'scale(1.1)', transformOrigin: 'center', display: 'flex' }}>
          {TIER_ICONS[tier]}
        </div>
        <span className="font-pixel text-xs uppercase whitespace-nowrap">
          {tierName(tier, mode)} +{points}
        </span>
      </div>
    );
  }

  const padding = size === 'sm' ? 'px-2 py-1' : size === 'lg' ? 'px-8 py-5' : 'px-4 py-3';
  const labelSize = size === 'sm' ? 'text-[11px]' : size === 'lg' ? 'text-sm' : 'text-xs';
  const scoreSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-4xl' : 'text-2xl';
  const iconScale = size === 'sm' ? 0.9 : size === 'lg' ? 1.8 : 1.3;

  return (
    <div
      className={`relative inline-flex flex-col items-center gap-1.5 border-2 ${padding} ${isLegendary ? 'animate-pulse' : ''}`}
      style={{ borderColor: color, backgroundColor: color + '1A', color }}
    >
      {size === 'lg' && (
        <span
          aria-hidden="true"
          className="absolute -inset-0.5 pointer-events-none animate-glow-in"
          style={{ boxShadow: TIER_GLOW[tier](color) }}
        />
      )}
      <div style={{ transform: `scale(${iconScale})`, transformOrigin: 'center' }}>
        {TIER_ICONS[tier]}
      </div>
      <span className={`font-pixel uppercase tracking-wide ${labelSize}`} style={{ color }}>
        {tierName(tier, mode)}
      </span>
      <span className={`font-pixel ${scoreSize}`} style={{ color }}>
        +{points}
      </span>
    </div>
  );
}

// Key of all five tiers: icon, name, points and a one-line description.
export function TierKey({ mode }: { mode?: string }) {
  return (
    <div className="mb-6">
      <p className="font-pixel text-sm text-lavender uppercase tracking-widest mb-3">Tier Key</p>
      <ul className="flex flex-col gap-2">
        {([1, 2, 3, 4, 5] as Tier[]).map(t => (
          <li key={t} className="flex items-start gap-3" style={{ color: TIER_COLORS[t] }}>
            <span className="mt-1.5 shrink-0 w-4 flex justify-center">{TIER_ICONS[t]}</span>
            <span className="flex-1" style={{ fontFamily: 'var(--font-vt323)' }}>
              <span className="font-pixel text-sm uppercase">{tierName(t, mode)} +{TIER_POINTS[t]}</span>
              <span className="block text-xl text-star/90 leading-tight mt-1">{tierBlurb(t, mode)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
