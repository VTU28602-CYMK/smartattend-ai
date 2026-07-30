import { useState } from 'react';
import { CreditCard, Nfc, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NFCTap({ cardUid, onComplete }) {
  const [stage, setStage] = useState('idle'); // idle, tapping, reading, done
  const start = () => {
    setStage('tapping');
    setTimeout(() => setStage('reading'), 800);
    setTimeout(() => { setStage('done'); onComplete?.({ ok: true, uid: cardUid }); }, 1900);
  };
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="relative flex h-40 w-64 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
        <Nfc size={28} className="absolute right-3 top-3 text-cyan-500" />
        {stage === 'idle' && (
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center gap-2 text-slate-500">
            <CreditCard size={52} className="text-cyan-500" />
            <p className="text-xs">Hold card near reader</p>
          </motion.div>
        )}
        {stage === 'tapping' && (
          <motion.div initial={{ y: -30, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}
            className="flex flex-col items-center gap-2 text-cyan-600">
            <CreditCard size={52} />
            <p className="text-xs font-medium">Tapping…</p>
          </motion.div>
        )}
        {stage === 'reading' && (
          <div className="flex flex-col items-center gap-2 text-cyan-600">
            <Loader2 size={40} className="animate-spin" />
            <p className="text-xs font-medium">Reading encrypted ID…</p>
          </div>
        )}
        {stage === 'done' && (
          <div className="flex flex-col items-center gap-2 text-emerald-600"><CheckCircle2 size={48} /><p className="text-xs font-medium">Card verified</p></div>
        )}
      </div>
      <p className="text-[11px] text-slate-400">NFC UID: {cardUid || 'NFC-••••••••'} · Encrypted identity</p>
      {stage === 'idle' && <button onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500"><Nfc size={16} /> Tap to attend</button>}
      {stage === 'done' && <p className="text-xs font-medium text-emerald-600">Tap-to-attend successful</p>}
    </div>
  );
}
