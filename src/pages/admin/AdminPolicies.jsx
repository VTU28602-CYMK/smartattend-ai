import { useEffect, useState } from 'react';
import { ShieldCheck, Save, Clock } from 'lucide-react';
import { apiGet, apiPut } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Toggle from '../../components/ui/Toggle';
import Spinner from '../../components/ui/Spinner';
import { METHOD_LABELS } from '../../lib/utils';
import { Field } from './AdminDepartments';

const METHODS = ['qr', 'face', 'nfc', 'proximity'];

export default function AdminPolicies() {
  const { profile } = useAuth();
  const [inst, setInst] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetch = async () => { setLoading(true); try { const r = await apiGet(`/api/institutions?id=${profile?.institution_id || 1}`); setInst(Array.isArray(r) ? r[0] : r); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.institution_id]);

  const allowed = (inst?.allowed_methods || 'qr,face,nfc,proximity').split(',').map(m => m.trim());
  const toggleMethod = (m) => {
    const next = allowed.includes(m) ? allowed.filter(x => x !== m) : [...allowed, m];
    setInst({ ...inst, allowed_methods: next.join(',') });
  };
  const save = async () => {
    setSaving(true);
    try { await apiPut('/api/institutions', { id: inst.id, allowed_methods: inst.allowed_methods, min_attendance_pct: inst.min_attendance_pct }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
    catch (e) { alert(e.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  return (
    <div>
      <PageHeader title="Attendance Policies" subtitle="Configure verification methods and minimum attendance thresholds."><Button onClick={save} disabled={saving}>{saving ? 'Saving…' : saved ? 'Saved!' : <><Save size={16} /> Save Policy</>}</Button></PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Verification Methods</h3>
          <p className="mb-4 text-xs text-slate-500">Enable one or multiple methods. Multi-factor verification provides the strongest anti-proxy protection.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {METHODS.map(m => (
              <div key={m} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div><p className="text-sm font-medium text-slate-800 dark:text-slate-100">{METHOD_LABELS[m]}</p><p className="text-[11px] text-slate-400">{m === 'qr' ? 'Dynamic rotating codes' : m === 'face' ? 'AI liveness + matching' : m === 'nfc' ? 'Encrypted tap-to-attend' : 'GPS/WiFi/BLE geo-fence'}</p></div>
                <Toggle checked={allowed.includes(m)} onChange={() => toggleMethod(m)} />
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Thresholds</h3>
          <Field label="Minimum Attendance %"><input type="number" min="0" max="100" value={inst?.min_attendance_pct ?? 75} onChange={e => setInst({ ...inst, min_attendance_pct: Number(e.target.value) })} className="input" /></Field>
          <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/40">
            <p className="flex items-center gap-2 text-xs text-slate-500"><Clock size={14} /> QR code expiry: 30s (rotating)</p>
            <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={14} /> Duplicate scan rejection: enabled</p>
            <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={14} /> Liveness detection: enabled</p>
            <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={14} /> Geo-fence radius: 100m default</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
