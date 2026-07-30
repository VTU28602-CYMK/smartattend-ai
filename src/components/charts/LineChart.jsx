import { useMemo } from 'react';

export default function LineChart({ data = [], height = 200, color = '#6366f1' }) {
  const w = 600, h = height, pad = 32;
  const max = Math.max(100, ...data.map(d => d.value));
  const points = data.map((d, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1);
    const y = h - pad - (d.value / max) * (h - pad * 2);
    return { x, y, ...d };
  });
  const path = useMemo(() => points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' '), [points]);
  const area = `${path} L${points[points.length-1]?.x || pad},${h - pad} L${points[0]?.x || pad},${h - pad} Z`;
  const gid = 'lg-' + color.replace('#', '');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.35" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {[0, 25, 50, 75, 100].map(g => (
        <g key={g}>
          <line x1={pad} y1={h - pad - (g/100)*(h-pad*2)} x2={w-pad} y2={h - pad - (g/100)*(h-pad*2)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
          <text x={pad-6} y={h - pad - (g/100)*(h-pad*2)+4} textAnchor="end" className="fill-slate-400 text-[10px]">{g}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${gid})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3.5" fill={color} stroke="white" strokeWidth="1.5" className="dark:stroke-slate-900" />
          <text x={p.x} y={h - 10} textAnchor="middle" className="fill-slate-400 text-[10px]">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}
