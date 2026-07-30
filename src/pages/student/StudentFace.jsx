import { useEffect, useState } from 'react';
import { ScanFace, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiPost } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import FaceVerification from '../../components/verify/FaceVerification';

export default function StudentFace() {
  const { profile } = useAuth();
  const [face, setFace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [done, setDone] = useState(false);
  const fetch = async () => { setLoading(true); try { const f = await apiGet(`/api/face-profiles?user_id=${profile?.id}`); setFace(f[0] || null); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.id]);
  const onComplete = async ({ confidence }) => {
    setRegistering(true);
    try { await apiPost('/api/face-profiles', { user_id: profile?.id, confidence_baseline: confidence, liveness_score: confidence, sample_count: 1 }); setDone(true); fetch(); } catch {} finally { setRegistering(false); }
  };
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  return (
    <div>
      <PageHeader title="Face ID Registration" subtitle="Register your face for AI verification with liveness detection." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          {done ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="rounded-full bg-emerald-100 p-4 text-emerald-600 dark:bg-emerald-500/15"><CheckCircle2 size={44} /></div>
              <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">Face profile registered!</p>
              <p className="text-sm text-slate-500">Your biometric profile is encrypted and used only for attendance verification.</p>
            </div>
          ) : registering ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500"><Loader2 size={18} className="animate-spin" /> Saving encrypted face profile…</div> : (
            <FaceVerification onComplete={onComplete} registered={false} />
          )}
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Registration Status</h3>
          <div className="space-y-3">
            <Row label="Profile registered" value={face?.registered ? <Badge status="active" dot>Yes</Badge> : <Badge status="pending" dot>No</Badge>} />
            <Row label="Confidence baseline" value={<span className="font-mono text-sm text-slate-700 dark:text-slate-200">{face ? `${(face.confidence_baseline * 100).toFixed(0)}%` : '—'}</span>} />
            <Row label="Liveness score" value={<span className="font-mono text-sm text-slate-700 dark:text-slate-200">{face ? `${(face.liveness_score * 100).toFixed(0)}%` : '—'}</span>} />
            <Row label="Samples captured" value={<span className="text-sm text-slate-700 dark:text-slate-200">{face?.sample_count || 0}</span>} />
          </div>
          <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-[11px] text-slate-500 dark:bg-slate-900/40">
            <p className="flex items-center gap-1.5"><ShieldCheck size={13} /> Liveness: blink + head-turn detection</p>
            <p className="flex items-center gap-1.5"><ShieldCheck size={13} /> Spoof detection: photo/video rejection</p>
            <p className="flex items-center gap-1.5"><ShieldCheck size={13} /> Encrypted at rest · never shared</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
function Row({ label, value }) { return (<div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 dark:border-slate-800"><span className="text-xs text-slate-500">{label}</span>{value}</div>); }
