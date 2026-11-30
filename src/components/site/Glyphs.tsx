/* Small geometric motifs: t-SNE = points/neighbourhoods, SVD = matrix blocks. */
const pts = [
  [18, 22],
  [26, 30],
  [22, 40],
  [32, 24],
  [60, 18],
  [68, 28],
  [74, 20],
  [64, 34],
  [40, 62],
  [48, 70],
  [36, 72],
  [52, 60],
  [82, 64],
  [88, 74],
  [78, 72],
] as const;

export function ScatterGlyph({ size = 96 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 100 90"
      width={size}
      height={size * 0.9}
      aria-hidden="true"
      className="text-current"
    >
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="currentColor" opacity={0.85} />
      ))}
      <circle
        cx={25}
        cy={29}
        r={14}
        fill="none"
        stroke="currentColor"
        strokeDasharray="2 3"
        opacity={0.6}
      />
      <circle
        cx={66}
        cy={25}
        r={13}
        fill="none"
        stroke="currentColor"
        strokeDasharray="2 3"
        opacity={0.6}
      />
    </svg>
  );
}

export function MatrixGlyph({ size = 96 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 60" width={size * 1.3} height={size * 0.65} aria-hidden="true">
      <rect x={2} y={8} width={30} height={44} fill="none" stroke="currentColor" />
      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={12 + i * 8}
          y1={8}
          x2={12 + i * 8}
          y2={52}
          stroke="currentColor"
          opacity={0.4}
        />
      ))}
      <rect x={42} y={14} width={32} height={32} fill="none" stroke="currentColor" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={44 + i * 7}
          y={16 + i * 7}
          width={6 - i}
          height={6 - i}
          fill="currentColor"
        />
      ))}
      <rect x={84} y={18} width={34} height={24} fill="none" stroke="currentColor" />
      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={84}
          y1={24 + i * 6}
          x2={118}
          y2={24 + i * 6}
          stroke="currentColor"
          opacity={0.4}
        />
      ))}
    </svg>
  );
}
