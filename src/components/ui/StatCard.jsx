import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export default function StatCard({ icon: Icon, label, value, sub, tone = 'indigo', trend }) {
  const tones = {
    indigo: 'from-indigo-500/20 to-indigo-500/5 text-indigo-400',
    emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400',
    amber: 'from-amber-500/20 to-amber-500/5 text-amber-400',
    rose: 'from-rose-500/20 to-rose-500/5 text-rose-400',
    cyan: 'from-cyan-500/20 to-cyan-500/5 text-cyan-400',
    violet: 'from-violet-500/20 to-violet-500/5 text-violet-400',
  };
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className={cn('rounded-xl bg-gradient-to-br p-2.5', tones[tone])}>
          {Icon && <Icon size={20} />}
        </div>
      </div>
      {trend != null && (
        <div className="mt-3 text-xs font-medium">
          <span className={trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}>{trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%</span>
          <span className="ml-1 text-slate-400">vs last week</span>
        </div>
      )}
    </motion.div>
  );
}
