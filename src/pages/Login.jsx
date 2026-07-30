import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { ScanFace, Mail, Lock, ArrowRight, ShieldCheck, ScanLine, QrCode, MapPin, Loader2, Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import Button from '../components/ui/Button';

const DEMO = [
  { role: 'Super Admin', email: 'superadmin@smartattend.ai', password: 'password123', tone: 'from-fuchsia-500 to-violet-600' },
  { role: 'Admin', email: 'admin@smartattend.ai', password: 'password123', tone: 'from-indigo-500 to-violet-600' },
  { role: 'Faculty', email: 'faculty@smartattend.ai', password: 'password123', tone: 'from-cyan-500 to-emerald-600' },
  { role: 'Student', email: 'student@smartattend.io', password: 'password123', tone: 'from-amber-500 to-orange-600' },
];

export default function Login() {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('signin');

  const submit = async (e) => {
    e?.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setError('Check your email to confirm your account, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/dashboard');
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const quickFill = (d) => { setEmail(d.email); setPassword(d.password); setMode('signin'); };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Left brand panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative flex items-center gap-3 text-white">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur"><ScanFace size={24} /></div>
          <div><p className="text-lg font-bold">SmartAttend AI</p><p className="text-xs text-white/70">Enterprise Attendance · Zero Proxy</p></div>
        </div>
        <div className="relative text-white">
          <h1 className="text-4xl font-bold leading-tight">Eliminate proxy attendance with multi-factor AI verification.</h1>
          <p className="mt-4 max-w-md text-white/80">Dynamic QR, AI face recognition, NFC smart IDs, and GPS/WiFi/BLE proximity — choose one or combine all based on your security policy.</p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[{ i: QrCode, t: 'Dynamic QR' }, { i: ScanFace, t: 'AI Face' }, { i: ScanLine, t: 'NFC Cards' }, { i: MapPin, t: 'GPS + WiFi' }].map(f => (
              <div key={f.t} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur"><f.i size={18} /><span className="text-sm font-medium">{f.t}</span></div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center gap-2 text-xs text-white/70"><ShieldCheck size={14} /> JWT auth · RBAC · Encrypted APIs · Audit logs · Device fingerprinting</div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col items-center justify-center p-6 lg:w-1/2">
        <div className="absolute right-4 top-4"><button onClick={toggle} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button></div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600"><ScanFace size={20} className="text-white" /></div><p className="text-lg font-bold text-slate-900 dark:text-white">SmartAttend <span className="text-indigo-500">AI</span></p></div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in to your secure attendance workspace.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Email</label>
              <div className="relative"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@institution.edu" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900" /></div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Password</label>
              <div className="relative"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900" /></div>
            </div>
            {error && <p className={`rounded-xl px-3 py-2 text-xs ${error.includes('Check your email') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10'}`}>{error}</p>}
            <Button type="submit" disabled={loading} className="w-full" size="lg">{loading ? <Loader2 size={16} className="animate-spin" /> : <>{mode === 'signin' ? 'Sign in' : 'Sign up'} <ArrowRight size={16} /></>}</Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />or<div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /></div>
          <button onClick={() => signInWithGoogle('SmartAttend AI')} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"><GoogleIcon /> Continue with Google</button>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <p className="mb-2 text-xs font-semibold text-slate-500">Quick demo access</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map(d => (
                <button key={d.role} onClick={() => quickFill(d)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-left text-xs hover:border-indigo-300 dark:border-slate-700 dark:hover:border-indigo-500/40">
                  <span className={`h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br ${d.tone}`} />
                  <span className="font-medium text-slate-700 dark:text-slate-200">{d.role}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">Password for all demo accounts: <span className="font-mono font-medium text-slate-500">password123</span></p>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">{mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}<button onClick={() => setMode(m => m === 'signin' ? 'signup' : 'signin')} className="font-semibold text-indigo-600 hover:underline">{mode === 'signin' ? 'Sign up' : 'Sign in'}</button></p>
        </motion.div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>);
}
