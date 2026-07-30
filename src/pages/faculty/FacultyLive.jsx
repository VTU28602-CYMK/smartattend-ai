import { useEffect, useState } from 'react';
import { Radio, RefreshCw, Users, CheckCircle2, QrCode, MapPin, ScanFace, CreditCard } from 'lucide-react';
import { apiGet, apiPost } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import DynamicQR from '../../components/verify/DynamicQR';
import { METHOD_LABELS, timeAgo } from '../../lib/utils';

export default function FacultyLive() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchSessions = async () => { try { const s = await apiGet(`/api/sessions?faculty_id=${profile?.id || 2}`); setSessions(s); if (!activeId && s.length) setActiveId(Number(sessionStorage.getItem('liveSession')) || (s.find(x => x.status === 'active') || s[0]).id); } catch {} finally { setLoading(false); } };
  const fetchUsers = async () => { try { setUsers(await apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`)); } catch {} };
  useEffect(() => { fetchSessions(); fetchUsers(); }, [profile?.id]);

  const active = sessions.find(s => s.id === activeId);
  const loadRecords = async () => { if (!activeId) return; try { setRecords(await apiGet(`/api/attendance?session_id=${activeId}`)); } catch {} };
  useEffect(() => { loadRecords(); }, [activeId]);
  useEffect(() => { if (!autoRefresh || !activeId) return; const t = setInterval(loadRecords, 5000); return () => clearInterval(t); }, [autoRefresh, activeId]);

  const userName = (id) => users.find(u => u.id === id)?.name || `Student #${id}`;
  const METHOD_ICON = { qr: QrCode, face: ScanFace, nfc: CreditCard, proximity: MapPin, manual: CheckCircle2 };
  const students = users.filter(u => u.role === 'student');
  const presentIds = new Set(records.map(r => r.user_id));

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  return (
    <div>
      <PageHeader title="Live Attendance Monitor" subtitle="Real-time verification feed for active sessions."><div className="flex items-center gap-2"><label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="accent-indigo-600" /> Auto-refresh</label><Button size="sm" variant="outline" onClick={loadRecords}><RefreshCw size={14} /> Refresh</Button></div></PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        {sessions.map(s => (<button key={s.id} onClick={() => setActiveId(s.id)} className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${activeId === s.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{s.title} <Badge tone={s.status === 'active' ? 'emerald' : 'slate'} className="ml-1">{s.status}</Badge></button>))}
      </div>
      {!active ? <Card className="p-2"><EmptyState icon={Radio} title="Select a session" subtitle="Choose a session to monitor live attendance." /></Card> : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Live Feed · {active.title}</h3>
              <div className="flex items-center gap-2 text-sm"><Users size={15} className="text-slate-400" /><span className="font-semibold text-slate-800 dark:text-slate-100">{presentIds.size}</span><span className="text-slate-400">/ {active.expected_count || students.length} present</span></div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${students.length ? (presentIds.size / students.length) * 100 : 0}%` }} /></div>
            <div className="mt-4 space-y-2">
              {records.length === 0 ? <EmptyState icon={CheckCircle2} title="No attendance yet" subtitle="Waiting for students to verify…" /> : records.map(r => {
                const Icon = METHOD_ICON[r.method] || CheckCircle2;
                return (<div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800/40"><div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 dark:bg-slate-800"><Icon size={15} /></div><div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{userName(r.user_id)}</p><p className="text-[11px] text-slate-400">{METHOD_LABELS[r.method]} · {timeAgo(r.timestamp)}</p></div></div><Badge status={r.status} dot>{r.status}</Badge></div>);
              })}
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Session QR</h3>
            <p className="mb-4 text-xs text-slate-500">Students scan this rotating code to verify attendance.</p>
            {active.status === 'active' ? <DynamicQR base={`SA-${active.session_token || active.id}`} expiresIn={30} /> : <div className="flex flex-col items-center gap-2 py-8 text-center"><Badge status={active.status} dot>{active.status}</Badge><p className="text-xs text-slate-400">Activate the session to display the live QR.</p></div>}
          </Card>
        </div>
      )}
    </div>
  );
}
