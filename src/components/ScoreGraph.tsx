'use client';

interface Props {
  buckets: number[];     // 7 counts: 0-99, 100-199, …, 600-700
  myBucket: number;      // 0-6
  percentile: number | null;
}

export default function ScoreGraph({ buckets, myBucket, percentile }: Props) {
  const W = 340;
  const H = 140;
  const PAD_L = 10;
  const PAD_R = 10;
  const PAD_T = 36; // room for YOU label
  const PAD_B = 22; // room for x-axis labels

  const graphW = W - PAD_L - PAD_R;
  const graphH = H - PAD_T - PAD_B;
  const barW = graphW / 7;

  const maxCount = Math.max(...buckets, 1);
  const heights = buckets.map(c => Math.max((c / maxCount) * graphH, c > 0 ? 4 : 0));

  // Smooth curve through bar-top centers (Catmull-Rom → cubic bezier)
  const pts = heights.map((h, i) => ({
    x: PAD_L + (i + 0.5) * barW,
    y: PAD_T + graphH - h,
  }));

  function curvePath(): string {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 5;
      const cp1y = p1.y + (p2.y - p0.y) / 5;
      const cp2x = p2.x - (p3.x - p1.x) / 5;
      const cp2y = p2.y - (p3.y - p1.y) / 5;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  const linePath = curvePath();
  const baseline = PAD_T + graphH;
  const fillPath = linePath
    ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseline} L ${pts[0].x.toFixed(1)} ${baseline} Z`
    : '';

  const labels = ['0', '100', '200', '300', '400', '500', '600+'];
  const myX = PAD_L + (myBucket + 0.5) * barW;
  const myBarTop = PAD_T + graphH - heights[myBucket];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full max-w-xs mx-auto block"
      aria-label="Score distribution graph"
    >
      {/* Area fill */}
      {fillPath && (
        <path d={fillPath} fill="#B79CFF" fillOpacity={0.08} />
      )}

      {/* Bars */}
      {heights.map((h, i) => {
        const isMe = i === myBucket;
        const x = PAD_L + i * barW;
        return (
          <rect
            key={i}
            x={x + 3}
            y={PAD_T + graphH - h}
            width={barW - 6}
            height={h}
            rx={3}
            fill={isMe ? '#FFD447' : '#5B2A9E'}
            fillOpacity={isMe ? 1 : 0.55}
          />
        );
      })}

      {/* Smooth curve */}
      {linePath && (
        <path
          d={linePath}
          stroke="#B79CFF"
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.7}
        />
      )}

      {/* YOU indicator */}
      <line
        x1={myX}
        y1={myBarTop - 2}
        x2={myX}
        y2={myBarTop - 10}
        stroke="#FFD447"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <text
        x={myX}
        y={myBarTop - 14}
        textAnchor="middle"
        fill="#FFD447"
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 7 }}
      >
        YOU
      </text>
      {percentile !== null && (
        <text
          x={W / 2}
          y={15}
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
        x1={PAD_L}
        y1={baseline}
        x2={W - PAD_R}
        y2={baseline}
        stroke="#5B2A9E"
        strokeWidth={1}
        opacity={0.4}
      />

      {/* X-axis labels */}
      {labels.map((lbl, i) => (
        <text
          key={i}
          x={PAD_L + (i + 0.5) * barW}
          y={H - 5}
          textAnchor="middle"
          fill="#B79CFF"
          fillOpacity={0.5}
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 5 }}
        >
          {lbl}
        </text>
      ))}
    </svg>
  );
}
