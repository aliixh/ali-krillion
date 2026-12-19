'use client';

interface Props {
  buckets: number[];
  myBucket: number;
  percentile: number | null;
  bucketWidth?: number;
}

// Bar chart of today's scores for one game: one bar per score range, your bar in yellow.
export default function ScoreGraph({ buckets, myBucket, percentile, bucketWidth = 100 }: Props) {
  const W = 340;
  const H = 130;
  const PAD_L = 12;
  const PAD_R = 12;
  const PAD_T = 30;
  const PAD_B = 20;

  const graphW = W - PAD_L - PAD_R;
  const graphH = H - PAD_T - PAD_B;
  const segW = graphW / buckets.length;
  const gap = Math.min(2, segW * 0.2);
  const baseline = PAD_T + graphH;
  const maxCount = Math.max(...buckets, 1);

  const myX = PAD_L + (myBucket + 0.5) * segW;
  const myH = (buckets[myBucket] / maxCount) * graphH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm mx-auto block" aria-label="Score distribution graph" style={{ shapeRendering: 'crispEdges' }}>
      {/* Percentile */}
      {percentile !== null && (
        <text x={W / 2} y={11} textAnchor="middle" fill="#B79CFF" fillOpacity={0.8}
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 7 }}>
          top {100 - percentile}% of players today
        </text>
      )}

      {/* Bars */}
      {buckets.map((n, i) => {
        const h = (n / maxCount) * graphH;
        const mine = i === myBucket;
        return (
          <g key={i}>
            {/* faint track so empty score ranges are still visible */}
            <rect x={PAD_L + i * segW + gap / 2} y={PAD_T} width={segW - gap} height={graphH} fill="#5B2A9E" fillOpacity={0.12} />
            {n > 0 && (
              <rect x={PAD_L + i * segW + gap / 2} y={baseline - h} width={segW - gap} height={h}
                fill={mine ? '#FFD447' : '#8C6BD8'} fillOpacity={mine ? 1 : 0.85} />
            )}
          </g>
        );
      })}

      {/* YOU label above your bar */}
      <text x={myX} y={Math.max(baseline - myH - 5, PAD_T - 6)} textAnchor="middle" fill="#FFD447"
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 7 }}>
        YOU
      </text>

      {/* Baseline */}
      <line x1={PAD_L} y1={baseline} x2={W - PAD_R} y2={baseline} stroke="#5B2A9E" strokeWidth={1} opacity={0.8} />

      {/* Score labels every 100 points */}
      {buckets.map((_, i) => ((i * bucketWidth) % 100 === 0 ? (
        <text key={i} x={PAD_L + i * segW} y={H - 5} textAnchor="middle" fill="#B79CFF" fillOpacity={0.7}
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 6 }}>
          {i * bucketWidth}
        </text>
      ) : null))}
      <text x={W - PAD_R} y={H - 5} textAnchor="middle" fill="#B79CFF" fillOpacity={0.7}
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 6 }}>
        {buckets.length * bucketWidth}
      </text>
    </svg>
  );
}
