import { useEffect, useState } from 'react';
import { FileBarChart, TrendingUp, Users, CalendarClock } from 'lucide-react';
import { apiGet } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import LineChart from '../../components/charts/LineChart';
import DataTable from '../../components/DataTable';
import { METHOD_LABELS, METHOD_COLORS } from '../../lib/utils';

export default function FacultyReports() {
  const { profile } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const [a, s, u] = await Promise.all([apiGet('/api/analytics'), apiGet(`/api/sessions?faculty_id=${profile?.id || 2}`), apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`)]);
        setAnalytics(a); setSessions(s); setUsers(u);
        const all = await Promise.all(s.map(x => apiGet(`/api/attendance?session_id=${x.id}`)));
        setRecords(all.flat());
      } catch {} finally { setLoading(false); }
    })();
  }, [profile?.id]);
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  const t = analytics?.totals || {};
  const trend = (analytics?.trend || []).map(d => ({ label: d.label, value: d.rate }));
  const userName = (id) => users.find(u => u.id === id)?.name || `Student #${id}`;
  const bySession = sessions.map(s => { const rs = records.filter(r => r.session_id === s.id); const present = rs.filter(r => r.status === 'present' || r.status === 'late').length; return { id: s.id, label: s.title, total: rs.length, present, rate: rs.length ? Math.round((present / rs.length) * 100) : 0 }; });
  const cols = [
    { key: 'label', label: 'Session', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{r.label}</span> },
    { key: 'present', label: 'Present', render: r => `${r.present}/${r.total}` },
    { key: 'rate', label: 'Rate', render: r => <Badge tone={r.rate >= 75 ? 'emerald' : 'rose'}>{r.rate}%</Badge> },
  ];
  return (
    <div>
      <PageHeader title="Reports" subtitle="Session-wise attendance breakdown and trends." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Overall Rate" value={`${t.overallRate ?? 0}%`} tone="indigo" />
        <StatCard icon={CalendarClock} label="My Sessions" value={sessions.length} tone="violet" />
        <StatCard icon={Users} label="Records Logged" value={records.length} tone="cyan" />
        <StatCard icon={FileBarChart} label="Flagged" value={t.flagged ?? 0} tone="rose" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5"><h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Weekly Trend</h3><LineChart data={trend} height={220} color="#8b5cf6" /></Card>
        <Card className="p-2"><div className="px-4 py-3"><h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Session Breakdown</h3></div>{bySession.length ? <DataTable columns={cols} rows={bySession} /> : <EmptyState icon={FileBarChart} title="No sessions yet" />}</Card>
      </div>
    </div>
  );
}
