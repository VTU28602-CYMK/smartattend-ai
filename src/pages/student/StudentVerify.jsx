import { useEffect, useState } from 'react';
import { ScanLine, QrCode, ScanFace, Nfc, MapPin, CheckCircle2, XCircle, Loader2, Radio, CalendarClock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiPost } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import DynamicQR from '../../components/verify/DynamicQR';
import FaceVerification from '../../components/verify/FaceVerification';
import NFCTap from '../../components/verify/NFCTap';
import ProximityCheck from '../../components/verify/ProximityCheck';
import { METHOD_LABELS, deviceFingerprint } from '../../lib/utils';

export default function StudentVerify() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [face, setFace] = useState(null);
  const [nfc, setNfc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const [method, setMethod] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [s, f, n] = await Promise.all([apiGet(`/api/sessions?institution_id=${profile?.institution_id || 1}`), apiGet(`/api/face-profiles?user_id=${profile?.id}`), apiGet(`/api/nfc-cards?user_id=${profile?.id}`)]);
        setSessions(s); setFace(f[0] || null); setNfc(n[0] || null);
        const active = s.find(x => x.status === 'active');
        if (active) setSessionId(active.id);
      } catch {} finally { setLoading(false); }
    })();
  }, [profile?.id]);

  const session = sessions.find(s => s.id === sessionId);
  const allowed = (session?.verification_methods || 'qr').split(',').map(m => m.trim()).filter(Boolean);
  const METHOD_ICON = { qr: QrCode, face: ScanFace, nfc: Nfc, proximity: MapPin };

  const mark = async ({ method, confidence, geo, ok }) => {
    setSubmitting(true); setResult(null);
    try {
      const res = await apiPost('/api/verify-attendance', { session_id: session.id, user_id: profile.id, method, confidence_score: confidence, location: session.location || 'On-campus', device_info: deviceFingerprint(), session_token: session.session_token, geo });
      setResult({ ok: true, flagged: res.flagged, method });
    } catch (e) {
      const dup = e.message.toLowerCase().includes('duplicate');
      setResult({ ok: false, error: e.message, duplicate: dup, method });
    } finally { setSubmitting(false); }
  };

  const handleFace = ({ confidence, ok }) => mark({ method: 'face', confidence });
  const handleNfc = ({ ok, uid }) => mark({ method: 'nfc', confidence: 1 });
  const handleProx = ({ ok, coords }) => mark({ method: 'proximity', confidence: 1, geo: coords });
  const handleQR = () => mark({ method: 'qr', confidence: 1 });

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Verify Attendance" subtitle="Confirm your presence using the session's enabled methods." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Select Session</h3>
          {sessions.length === 0 ? <EmptyState icon={CalendarClock} title="No sessions available" /> : (
            <div className="space-y-2">
              {sessions.map(s => (
                <button key={s.id} onClick={() => { setSessionId(s.id); setMethod(null); setResult(null); }} className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${sessionId === s.id ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'}`}>
                  <div><p className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.title}</p><p className="text-[11px] text-slate-400">{s.location || 'On-campus'}</p></div>
                  <Badge status={s.status} dot>{s.status}</Badge>
                </button>
              ))}
            </div>
          )}
          <p className="mt-3 text-[11px] text-slate-400">Only <span className="font-medium text-emerald-500">active</span> sessions accept verification.</p>
        </Card>

        <Card className="p-5 lg:col-span-2">
          {!session ? <EmptyState icon={ScanLine} title="Choose a session to begin" subtitle="Pick a session from the list to see enabled verification methods." /> : (
            <>
              <div className="mb-4"><p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{session.title}</p><div className="mt-2 flex flex-wrap gap-1.5">{allowed.map(m => <Badge key={m} tone="indigo">{METHOD_LABELS[m]}</Badge>)}</div></div>
              {!method && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {allowed.map(m => { const Icon = METHOD_ICON[m]; return (
                    <button key={m} onClick={() => { setMethod(m); setResult(null); }} className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 p-4 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-800 dark:hover:bg-indigo-500/10">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 text-indigo-500"><Icon size={22} /></div>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{METHOD_LABELS[m]}</span>
                    </button>
                  ); })}
                </div>
              )}
              {method && (
                <div>
                  <div className="mb-4 flex items-center justify-between"><Badge tone="indigo">{METHOD_LABELS[method]}</Badge><button onClick={() => { setMethod(null); setResult(null); }} className="text-xs text-slate-400 hover:text-slate-600">Change method</button></div>
                  {result ? <ResultView result={result} onReset={() => { setMethod(null); setResult(null); }} /> : submitting ? <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500"><Loader2 size={18} className="animate-spin" /> Verifying & recording attendance…</div> : (
                    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                      {method === 'qr' && (<div className="flex flex-col items-center gap-4"><DynamicQR base={`SA-${session.session_token || session.id}`} expiresIn={30} size={180} /><Button onClick={handleQR}><ScanLine size={16} /> Scan & Mark Present</Button></div>)}
                      {method === 'face' && <FaceVerification onComplete={handleFace} registered={!!face?.registered} />}
                      {method === 'nfc' && <NFCTap cardUid={nfc?.card_uid} onComplete={handleNfc} />}
                      {method === 'proximity' && <ProximityCheck session={session} onComplete={handleProx} />}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function ResultView({ result, onReset }) {
  const ok = result.ok && !result.duplicate;
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <div className={`rounded-full p-4 ${ok ? (result.flagged ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/15' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15') : 'bg-rose-100 text-rose-600 dark:bg-rose-500/15'}`}>{ok ? (result.flagged ? <ScanFace size={40} /> : <CheckCircle2 size={40} />) : <XCircle size={40} />}</div>
      <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{result.duplicate ? 'Duplicate scan rejected' : ok ? (result.flagged ? 'Verified — flagged for review' : 'Attendance confirmed!') : 'Verification failed'}</p>
      <p className="max-w-xs text-xs text-slate-500">{result.duplicate ? 'You have already marked attendance for this session.' : ok ? `Recorded via ${METHOD_LABELS[result.method]}.` : result.error}</p>
      <Button variant="outline" onClick={onReset}>Verify another method</Button>
    </div>
  );
}
