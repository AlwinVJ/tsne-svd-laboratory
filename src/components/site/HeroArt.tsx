/* Abstract hero: high-dimensional cloud → 2-D embedding, alongside A = UΣVᵀ blocks. Deterministic coordinates (no Math.random at module scope). */
const cloud = Array.from({ length: 42 }, (_, i) => {
  const a = i * 2.399;
  const r = 14 + ((i * 37) % 60);
  return { x: 110 + Math.cos(a) * r, y: 120 + Math.sin(a) * r * 0.75, z: (i * 13) % 7 };
});
const clusters = [
  { cx: 330, cy: 70 },
  { cx: 400, cy: 130 },
  { cx: 320, cy: 175 },
];

export function HeroArt() {
  return (
    <svg
      viewBox="0 0 520 380"
      className="h-auto w-full text-gold"
      role="img"
      aria-label="Points in a high-dimensional cloud mapped to clusters in two dimensions, and a matrix split into three factor blocks"
    >
      {/* high-dim cloud with projection axes */}
      <g opacity={0.9}>
        <line x1={110} y1={120} x2={40} y2={200} stroke="currentColor" opacity={0.3} />
        <line x1={110} y1={120} x2={200} y2={180} stroke="currentColor" opacity={0.3} />
        <line x1={110} y1={120} x2={110} y2={20} stroke="currentColor" opacity={0.3} />
        {cloud.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={1.5 + p.z * 0.35}
            fill="currentColor"
            opacity={0.35 + p.z * 0.08}
          />
        ))}
      </g>
      {/* mapping arrow */}
      <path
        d="M200 110 C 240 80, 260 80, 285 95"
        fill="none"
        stroke="currentColor"
        strokeDasharray="3 4"
      />
      <path d="M280 89 l7 6 -9 2" fill="none" stroke="currentColor" />
      {/* 2-D embedding frame */}
      <rect
        x={285}
        y={30}
        width={180}
        height={180}
        fill="none"
        stroke="currentColor"
        opacity={0.5}
      />
      {clusters.map((c, k) =>
        Array.from({ length: 9 }, (_, i) => {
          const a = i * 0.7 + k;
          const r = 4 + (i % 4) * 4;
          return (
            <circle
              key={`${k}-${i}`}
              cx={c.cx + Math.cos(a) * r}
              cy={c.cy + Math.sin(a) * r}
              r={3}
              fill="currentColor"
            />
          );
        }),
      )}
      {/* matrix decomposition blocks */}
      <g transform="translate(40 250)" className="font-mono" fontSize={14} fill="currentColor">
        <rect
          x={0}
          y={0}
          width={90}
          height={100}
          fill="currentColor"
          opacity={0.15}
          stroke="currentColor"
        />
        <text x={38} y={56}>
          A
        </text>
        <text x={102} y={56}>
          =
        </text>
        <rect x={125} y={0} width={60} height={100} fill="none" stroke="currentColor" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={127 + i * 19}
            y={2}
            width={17}
            height={96}
            fill="currentColor"
            opacity={0.25 - i * 0.06}
          />
        ))}
        <text x={150} y={118}>
          U
        </text>
        <rect x={200} y={20} width={60} height={60} fill="none" stroke="currentColor" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={202 + i * 19}
            y={22 + i * 19}
            width={17 - i * 4}
            height={17 - i * 4}
            fill="currentColor"
          />
        ))}
        <text x={224} y={118}>
          Σ
        </text>
        <rect x={275} y={20} width={150} height={60} fill="none" stroke="currentColor" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={277}
            y={22 + i * 19}
            width={146}
            height={17}
            fill="currentColor"
            opacity={0.25 - i * 0.06}
          />
        ))}
        <text x={340} y={118}>
          Vᵀ
        </text>
      </g>
    </svg>
  );
}
