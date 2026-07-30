import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, CalendarClock, ShieldAlert, ShieldCheck, TrendingUp, Activity, CheckCircle2,
  QrCode, ScanFace, CreditCard, MapPin, Crown, Building2, Radio, FileCheck, CalendarOff, IdCard, ScanLine, Bell
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiGet } from '../lib/api';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import LineChart from '../components/charts/LineChart';
import DonutChart from '../components/charts/DonutChart';
import Spinner from '../components/ui/Spinner';
import PageHeader from '../components/PageHeader';
import { ROLE_LABELS, METHOD_LABELS, METHOD_COLORS, formatDateTime } from '../lib/utils';

const METHOD_ICON = { qr: QrCode, face: ScanFace, nfc: CreditCard, proximity: MapPin, manual: CheckCircle2 };
const QUICK_TONE = {
  indigo: 'from-indigo-500/20 to-indigo-500/5 text-indigo-400',
  violet: 'from-violet-500/20 to-violet-500/5 text-violet-400',
  emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400',
  amber: 'from-amber-500/20 to-amber-500/5 text-amber-400',
};

export default function Dashboard() {
  const { profile } = useAuth();
  const role = profile?.role || 'student';
  const [analytics, setAnalytics] = useState(null);
  const [records, setRecords] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (role === 'student') {
          const [recs, lvs] = await Promise.all([
            apiGet(`/api/attendance?user_id=${profile.id}&limit=50`),
            apiGet(`/api/leave-requests?user_id=${profile.id}`),
          ]);
          setRecords(recs); setLeaves(lvs);
        } else {
          setAnalytics(await apiGet('/api/analytics'));
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [profile?.id, role]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size={28} /></div>;

  const greeting = (() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; })();

  return (
    <div>
      <PageHeader title={`${greeting}, ${profile?.name?.split(' ')[0] || 'there'} 👋`} subtitle={`You're signed in as ${ROLE_LABELS[role]}. Here's your ${role === 'student' ? 'attendance' : 'organization'} overview.`} />
      {role === 'student' ? <StudentView records={records} leaves={leaves} /> : <OrgView analytics={analytics} role={role} />}
    </div>
  );
}

function QuickLink({ to, icon: Icon, label, tone = 'indigo' }) {
  return (
    <Link to={to} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/40">
      <div className={`rounded-xl bg-gradient-to-br p-2.5 ${QUICK_TONE[tone]}`}><Icon size={20} /></div>
      <div><p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p><p className="text-xs text-slate-400">Open →</p></div>
    </Link>
  );
}

function StudentView({ records, leaves }) {
  const present = records.filter(r => r.status === 'present').length;
  const late = records.filter(r => r.status === 'late').length;
  const flagged = records.filter(r => r.flagged).length;
  const total = records.length;
  const rate = total ? Math.round(((present + late) / total) * 100) : 0;
  const pendingLeaves = leaves.filter(l => l.status === 'pending').length;
  const methodCount = {};
  records.forEach(r => methodCount[r.method] = (methodCount[r.method] || 0) + 1);
  const donut = Object.entries(methodCount).map(([k, v]) => ({ label: METHOD_LABELS[k] || k, value: v, tone: METHOD_COLORS[k] || 'slate' }));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Attendance Rate" value={`${rate}%`} sub={`${present + late} of ${total} sessions`} tone={rate >= 75 ? 'emerald' : 'rose'} />
        <StatCard icon={CheckCircle2} label="Present" value={present} sub={`${late} late`} tone="indigo" />
        <StatCard icon={ShieldAlert} label="Flagged" value={flagged} sub="proxy checks" tone="rose" />
        <StatCard icon={CalendarOff} label="Pending Leaves" value={pendingLeaves} sub={`${leaves.length} total requests`} tone="amber" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickLink to="/student/id-card" icon={IdCard} label="Digital ID" tone="indigo" />
        <QuickLink to="/student/my-qr" icon={QrCode} label="My QR" tone="violet" />
        <QuickLink to="/student/verify" icon={ScanLine} label="Verify Attendance" tone="emerald" />
        <QuickLink to="/student/leave" icon={CalendarOff} label="Leave Request" tone="amber" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Recent Attendance</h3>
          {records.length === 0 ? <p className="py-8 text-center text-sm text-slate-400">No attendance records yet. Verify attendance in an active session to get started.</p> : (
            <div className="space-y-2">
              {records.slice(0, 6).map(r => {
                const Icon = METHOD_ICON[r.method] || CheckCircle2;
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800/40">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 dark:bg-slate-800"><Icon size={15} /></div>
                      <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{METHOD_LABELS[r.method] || r.method}</p><p className="text-[11px] text-slate-400">{formatDateTime(r.timestamp)}</p></div>
                    </div>
                    <Badge status={r.status} dot>{r.status}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Verification Methods</h3>
          {donut.length ? <DonutChart data={donut} size={160} /> : <p className="py-8 text-center text-sm text-slate-400">No data yet.</p>}
        </Card>
      </div>
    </div>
  );
}

function OrgView({ analytics, role }) {
  const t = analytics?.totals || {};
  const trend = (analytics?.trend || []).map(d => ({ label: d.label, value: d.rate }));
  const methods = (analytics?.methods || []).map(m => ({ label: METHOD_LABELS[m.method] || m.method, value: m.count, tone: METHOD_COLORS[m.method] || 'slate' }));
  const quick = role === 'faculty' ? [
    { to: '/faculty/sessions', icon: CalendarClock, label: 'Create Session' },
    { to: '/faculty/live', icon: Radio, label: 'Live Monitor' },
    { to: '/faculty/exceptions', icon: FileCheck, label: 'Approve Exceptions' },
    { to: '/faculty/reports', icon: TrendingUp, label: 'Reports' },
  ] : role === 'superadmin' ? [
    { to: '/super/organizations', icon: Building2, label: 'Organizations' },
    { to: '/super/subscriptions', icon: Crown, label: 'Subscriptions' },
    { to: '/super/system', icon: Activity, label: 'System Monitor' },
    { to: '/admin/analytics', icon: TrendingUp, label: 'AI Analytics' },
  ] : [
    { to: '/admin/users', icon: Users, label: 'Manage Users' },
    { to: '/admin/policies', icon: ShieldCheck, label: 'Policies' },
    { to: '/admin/qr', icon: QrCode, label: 'QR Identities' },
    { to: '/admin/analytics', icon: TrendingUp, label: 'Analytics' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Overall Attendance" value={`${t.overallRate ?? 0}%`} sub={`${t.records ?? 0} records`} tone="indigo" trend={4} />
        <StatCard icon={Users} label="Students / Employees" value={t.students ?? 0} sub={`${t.activeSessions ?? 0} active sessions`} tone="cyan" />
        <StatCard icon={CalendarClock} label="Total Sessions" value={t.sessions ?? 0} sub={`${t.activeSessions ?? 0} active now`} tone="violet" />
        <StatCard icon={ShieldAlert} label="Proxy Attempts" value={t.proxyAttempts ?? 0} sub={`${t.flagged ?? 0} flagged records`} tone="rose" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quick.map(q => <QuickLink key={q.to} to={q.to} icon={q.icon} label={q.label} />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Attendance Trend (7 days)</h3><Badge tone="indigo">Live</Badge></div>
          <LineChart data={trend} height={220} color="#6366f1" />
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Verification Methods</h3>
          {methods.length ? <DonutChart data={methods} size={160} /> : <p className="py-8 text-center text-sm text-slate-400">No data yet.</p>}
        </Card>
      </div>
    </div>
  );
}
