export default function Card({ children, className = '', ...rest }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none ${className}`} {...rest}>
      {children}
    </div>
  );
}
