export default function AreaChart({ labels, series, height = 240 }) {
  const W = 640, H = height, pl = 30, pb = 26, pt = 10, pr = 8, n = labels.length;
  const max = Math.max(4, ...series.flatMap((s) => s.values)); const top = Math.ceil(max / 4) * 4;
  const X = (i) => pl + (i * (W - pl - pr)) / (n - 1), Y = (v) => pt + (1 - v / top) * (H - pt - pb);
  const line = (vals) => vals.map((v, i) => { if (!i) return `M${X(0)},${Y(v)}`; const x0 = X(i - 1), x1 = X(i), m = (x0 + x1) / 2; return `C${m},${Y(vals[i - 1])} ${m},${Y(v)} ${x1},${Y(v)}`; }).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Monthly recap chart">
      <defs>{series.map((s, k) => <linearGradient key={k} id={`ag${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: s.color, stopOpacity: 0.32 }} /><stop offset="1" style={{ stopColor: s.color, stopOpacity: 0 }} /></linearGradient>)}</defs>
      {[0, 1, 2, 3, 4].map((g) => { const v = (top / 4) * g; return <g key={g}><line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} style={{ stroke: 'var(--line)' }} /><text x={pl - 6} y={Y(v) + 4} textAnchor="end" fontSize="10" style={{ fill: 'var(--muted)' }}>{v}</text></g>; })}
      {labels.map((l, i) => <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="10" style={{ fill: 'var(--muted)' }}>{l}</text>)}
      {series.map((s, k) => <g key={k}><path d={`${line(s.values)} L${X(n - 1)},${Y(0)} L${X(0)},${Y(0)} Z`} fill={`url(#ag${k})`} /><path d={line(s.values)} fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: s.color }} />
        {s.values.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3" style={{ fill: 'var(--surface)', stroke: s.color }} strokeWidth="2" />)}</g>)}
    </svg>
  );
}
