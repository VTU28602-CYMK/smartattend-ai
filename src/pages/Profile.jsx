import { useState } from 'react';
import { Fingerprint, ShieldCheck, Mail, Building2, Smartphone, Globe, Clock, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import PageHeader from '../components/PageHeader';
import { ROLE_LABELS, deviceFingerprint, formatDateTime } from '../lib/utils';

export default function Profile() {
  const { profile, user } = useAuth();
  const [fp] = useState(deviceFingerprint);
  const [fpRotated, setFpRotated] = useState(fp);
  const items = [
    { icon: Mail, label: 'Email', value: profile?.email },
    { icon: Building2, label: 'Organization ID', value: profile?.institution_id },
    { icon: ShieldCheck, label: 'Role', value: ROLE_LABELS[profile?.role] },
    { icon: CheckCircle2, label: 'Status', value: profile?.status },
  ];
  return (
    <div>
      <PageHeader title="Profile & Security" subtitle="Your account details and device security posture." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <div className="mx-auto w-fit"><Avatar name={profile?.name} size={88} src={profile?.avatar_url} /></div>
          <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{profile?.name}</h3>
          <p className="text-sm text-slate-500">{profile?.email}</p>
          <div className="mt-3 flex justify-center gap-2"><Badge status={profile?.status} dot>{ROLE_LABELS[profile?.role]}</Badge></div>
          <div className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-left dark:bg-emerald-500/10"><p className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"><ShieldCheck size={14} /> JWT session active · encrypted</p><p className="mt-1 text-[11px] text-emerald-600/70">Token rotates automatically. RBAC enforced on all API routes.</p></div>
        </Card>
        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Account Information</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map(it => (
              <div key={it.label} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="flex items-center gap-2 text-xs text-slate-400"><it.icon size={14} /> {it.label}</p>
                <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">{it.value || '—'}</p>
              </div>
            ))}
          </div>
          <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-800 dark:text-slate-100">Device Fingerprint</h3>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Fingerprint size={18} className="text-indigo-500" /><span className="font-mono text-sm font-medium text-slate-700 dark:text-slate-200">{fpRotated}</span></div>
              <button onClick={() => setFpRotated(deviceFingerprint())} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"><RefreshCw size={12} /> Regenerate</button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 sm:grid-cols-3">
              <span className="flex items-center gap-1.5"><Smartphone size={13} /> {navigator.platform || 'Web'}</span>
              <span className="flex items-center gap-1.5"><Globe size={13} /> {navigator.language}</span>
              <span className="flex items-center gap-1.5"><Clock size={13} /> UTC{(-new Date().getTimezoneOffset()/60>=0?'+':'')}{-new Date().getTimezoneOffset()/60}</span>
              <span>Screen {screen.width}×{screen.height}</span>
              <span>{navigator.hardwareConcurrency || '?'} cores</span>
              <span>{navigator.onLine ? 'Online' : 'Offline'}</span>
            </div>
            <p className="mt-3 text-[11px] text-slate-400">This fingerprint is attached to every attendance record and audit log entry to detect device reuse and proxy attempts.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
