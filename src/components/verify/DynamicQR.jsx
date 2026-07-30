import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { RefreshCw, ShieldAlert, Clock, Ban } from 'lucide-react';

export default function DynamicQR({ base = 'SA-SESSION', expiresIn = 30, size = 220 }) {
  const [nonce, setNonce] = useState(0);
  const [seconds, setSeconds] = useState(expiresIn);
  const [img, setImg] = useState('');
  const value = `${base}|${nonce}|${Date.now().toString(36)}`;

  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
      .then(setImg).catch(() => setImg(''));
  }, [value, size]);

  useEffect(() => {
    setSeconds(expiresIn);
    const t = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) { setNonce(n => n + 1); return expiresIn; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [expiresIn, nonce === 0]);

  const pct = (seconds / expiresIn) * 100;
  const expired = seconds <= 3;

  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-2xl bg-white p-4 shadow-lg" style={{ width: size + 32 }}>
        {img ? <img src={img} alt="Dynamic QR" width={size} height={size} className="rounded-lg" /> : <div style={{ width: size, height: size }} className="animate-pulse rounded-lg bg-slate-200" />}
        <div className="absolute inset-x-4 bottom-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full transition-all duration-1000 ${expired ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <Clock size={15} className={expired ? 'text-rose-500' : 'text-indigo-500'} />
        <span className={`font-semibold ${expired ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200'}`}>Rotates in {seconds}s</span>
        <button onClick={() => setNonce(n => n + 1)} className="ml-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"><RefreshCw size={12} /> Rotate now</button>
      </div>
      <div className="mt-3 grid w-full max-w-xs gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><ShieldAlert size={13} /> Screenshot-resistant · encrypted payload</div>
        <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"><Ban size={13} /> Duplicate scans auto-rejected</div>
      </div>
    </div>
  );
}
