const TONES = { indigo: '#6366f1', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e', cyan: '#06b6d4', violet: '#8b5cf6', slate: '#94a3b8' };

export default function DonutChart({ data = [], size = 180, thickness = 28 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const seg = (<circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={TONES[d.tone] || TONES.slate} strokeWidth={thickness} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} strokeLinecap="round" />);
          offset += len;
          return seg;
        })}
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central" className="rotate-90 fill-slate-900 dark:fill-white" style={{ transform: 'rotate(90deg)', transformOrigin: 'center', fontSize: 22, fontWeight: 700 }}>{total}</text>
      </svg>
      <div className="space-y-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: TONES[d.tone] || TONES.slate }} />
            <span className="text-slate-600 dark:text-slate-300">{d.label}</span>
            <span className="font-semibold text-slate-900 dark:text-white">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
