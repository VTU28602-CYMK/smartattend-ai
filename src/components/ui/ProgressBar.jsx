export default function ProgressBar({ value = 0, tone = 'indigo', size = 'md', showLabel = false }) {
  const tones = {
    indigo: 'bg-indigo-500', emerald: 'bg-emerald-500', amber: 'bg-amber-500', rose: 'bg-rose-500', cyan: 'bg-cyan-500', violet: 'bg-violet-500',
  };
  const h = size === 'sm' ? 'h-1.5' : 'h-2.5';
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      <div className={`w-full ${h} rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden`}>
        <div className={`${h} rounded-full ${tones[tone] || tones.indigo} transition-all duration-500`} style={{ width: `${v}%` }} />
      </div>
      {showLabel && <div className="mt-1 text-xs text-slate-500">{v}%</div>}
    </div>
  );
}
