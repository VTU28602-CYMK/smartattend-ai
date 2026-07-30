import { cn } from '../lib/utils';

export default function DataTable({ columns, rows, empty = 'No records found.' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left dark:border-slate-800">
            {columns.map((c) => (
              <th key={c.key} className={cn('whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400', c.className)}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-slate-400">{empty}</td></tr>
          ) : rows.map((row, i) => (
            <tr key={row.id || i} className="border-b border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
              {columns.map((c) => (
                <td key={c.key} className={cn('whitespace-nowrap px-4 py-3 text-slate-700 dark:text-slate-300', c.cellClassName)}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
