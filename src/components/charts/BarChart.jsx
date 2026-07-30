const TONES = { indigo: '#6366f1', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e', cyan: '#06b6d4', violet: '#8b5cf6' };

export default function BarChart({ data = [], height = 200, tone = 'indigo' }) {
  const w = 600, h = height, pad = 36;
  const max = Math.max(1, ...data.map(d => d.value));
  const bw = (w - pad * 2) / Math.max(1, data.length) * 0.6;
  const color = TONES[tone] || TONES.indigo;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      {[0, 25, 50, 75, 100].map(g => (
        <line key={g} x1={pad} y1={h - pad - (g/100)*(h-pad*2)} x2={w-pad} y2={h - pad - (g/100)*(h-pad*2)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
      ))}
      {data.map((d, i) => {
        const x = pad + (i * (w - pad * 2)) / Math.max(1, data.length) + ((w - pad * 2) / Math.max(1, data.length) - bw) / 2;
        const bh = (d.value / max) * (h - pad * 2);
        return (
          <g key={i}>
            <rect x={x} y={h - pad - bh} width={bw} height={bh} rx="5" fill={color} opacity="0.9" />
            <text x={x + bw/2} y={h - pad - bh - 6} textAnchor="middle" className="fill-slate-500 dark:fill-slate-300 text-[10px]" fontSize="11">{d.value}</text>
            <text x={x + bw/2} y={h - 10} textAnchor="middle" className="fill-slate-400 text-[10px]">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
