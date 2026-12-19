'use client';

interface Props {
  buckets: number[];
  myBucket: number;
  percentile: number | null;
  bucketWidth?: number;
}

export default function ScoreGraph({ buckets, myBucket, percentile, bucketWidth = 100 }: Props) {
  const W = 340;
  const H = 120;
  const PAD_L = 12;
  const PAD_R = 12;
  const PAD_T = 28;
  const PAD_B = 20;

  const graphW = W - PAD_L - PAD_R;
  const graphH = H - PAD_T - PAD_B;
  const segW = graphW / buckets.length;

  const maxCount = Math.max(...buckets, 1);
  const heights = buckets.map(c => (c / maxCount) * graphH);

  const pts = heights.map((h, i) => ({
    x: PAD_L + (i + 0.5) * segW,
    y: Math.min(PAD_T + graphH - h, PAD_T + graphH),
  }));

  const baseline = PAD_T + graphH;

  function curvePath(): string {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 5;
      const cp1y = Math.min(p1.y + (p2.y - p0.y) / 5, baseline);
      const cp2x = p2.x - (p3.x - p1.x) / 5;
      const cp2y = Math.min(p2.y - (p3.y - p1.y) / 5, baseline);
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  const linePath = curvePath();

  const fillPath = linePath
    ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseline} L ${pts[0].x.toFixed(1)} ${baseline} Z`
    : '';

  // Label every 100 points, wherever that falls in the bars.
  const labels = buckets.map((_, i) => ((i * bucketWidth) % 100 === 0 ? `${i * bucketWidth}` : ''));
  const myX = PAD_L + (myBucket + 0.5) * segW;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full max-w-xs mx-auto block"
      aria-label="Score distribution graph"
    >
      <defs>
        <clipPath id="graph-area">
          <rect x={PAD_L} y={PAD_T} width={graphW} height={graphH} />
        </clipPath>
      </defs>

      {/* Filled area */}
      {fillPath && (
        <path d={fillPath} fill="#5B2A9E" fillOpacity={0.55} clipPath="url(#graph-area)" />
      )}

      {/* Smooth curve */}
      {linePath && (
        <path
          d={linePath}
          stroke="#B79CFF"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          clipPath="url(#graph-area)"
        />
      )}

      {/* Vertical YOU line */}
      <line
        x1={myX} y1={PAD_T}
        x2={myX} y2={baseline}
        stroke="#FFD447"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="3 2"
      />

      {/* YOU label above line */}
      <text
        x={myX}
        y={PAD_T - 6}
        textAnchor="middle"
        fill="#FFD447"
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 7 }}
      >
        YOU
      </text>

      {/* Percentile */}
      {percentile !== null && (
        <text
          x={W / 2}
          y={12}
          textAnchor="middle"
          fill="#B79CFF"
          fillOpacity={0.7}
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 6 }}
        >
          top {100 - percentile}% of players today
        </text>
      )}

      {/* Baseline */}
      <line
        x1={PAD_L} y1={baseline}
        x2={W - PAD_R} y2={baseline}
        stroke="#5B2A9E"
        strokeWidth={1}
        opacity={0.6}
      />

      {/* X-axis labels */}
      {labels.map((lbl, i) => lbl && (
        <text
          key={i}
          x={PAD_L + i * segW}
          y={H - 4}
          textAnchor="middle"
          fill="#B79CFF"
          fillOpacity={0.5}
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 5 }}
        >
          {lbl}
        </text>
      ))}
      <text x={W - PAD_R} y={H - 4} textAnchor="middle" fill="#B79CFF" fillOpacity={0.5}
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 5 }}>
        {buckets.length * bucketWidth}
      </text>
    </svg>
  );
}
