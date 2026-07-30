import { useEffect, useState } from 'react';
import { TrendingUp, AlertTriangle, Users, ShieldAlert, Download } from 'lucide-react';
import { apiGet } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import DonutChart from '../../components/charts/DonutChart';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import { METHOD_LABELS, METHOD_COLORS, formatDateTime } from '../../lib/utils';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => { try { setData(await apiGet('/api/analytics')); } catch {} finally { setLoading(false); } })(); }, []);
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (!data) return <EmptyState icon={TrendingUp} title="No analytics data" />;
  const t = data.totals;
  const trend = data.trend.map(d => ({ label: d.label, value: d.rate }));
  const methods = data.methods.map(m => ({ label: METHOD_LABELS[m.method], value: m.count, tone: METHOD_COLORS[m.method] }));
  const deptBars = data.byDepartment.map((d, i) => ({ label: `Dept ${d.department}`, value: d.rate }));
  const lowCols = [
    { key: 'name', label: 'Student', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{r.name}</span> },
    { key: 'rate', label: 'Attendance', render: r => <Badge tone={r.rate < 60 ? 'rose' : 'amber'}>{r.rate}%</Badge> },
    { key: 'total', label: 'Sessions', render: r => r.total },
  ];
  const suspCols = [
    { key: 'method', label: 'Method', render: r => <Badge tone={METHOD_COLORS[r.method]}>{METHOD_LABELS[r.method]}</Badge> },
    { key: 'confidence_score', label: 'Confidence', render: r => <span className="font-mono text-xs text-rose-500">{((r.confidence_score || 0) * 100).toFixed(0)}%</span> },
    { key: 'timestamp', label: 'Time', render: r => <span className="text-xs text-slate-400">{formatDateTime(r.timestamp)}</span> },
    { key: 'location', label: 'Location', render: r => <span className="text-xs text-slate-500">{r.location || '—'}</span> },
  ];
  return (
    <div>
      <PageHeader title="AI Attendance Analytics" subtitle="Trends, shortage predictions, suspicious behavior & proxy detection."><button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><Download size={16} /> Export</button></PageHeader>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Overall Rate" value={`${t.overallRate}%`} tone="indigo" />
        <StatCard icon={Users} label="At-Risk Students" value={data.lowAttendance.length} tone="amber" />
        <StatCard icon={ShieldAlert} label="Proxy Attempts" value={t.proxyAttempts} tone="rose" />
        <StatCard icon={AlertTriangle} label="Flagged Records" value={t.flagged} tone="amber" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2"><h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Attendance Trend (7 days)</h3><LineChart data={trend} height={240} color="#6366f1" /></Card>
        <Card className="p-5"><h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Method Distribution</h3>{methods.length ? <DonutChart data={methods} size={160} /> : <p className="py-8 text-center text-sm text-slate-400">No data</p>}</Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5"><h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Attendance by Department (%)</h3>{deptBars.length ? <BarChart data={deptBars} height={220} tone="violet" /> : <p className="py-8 text-center text-sm text-slate-400">No data</p>}</Card>
        <Card className="p-5"><h3 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Shortage Prediction · At-Risk Students</h3><p className="mb-3 text-xs text-slate-500">Students below the 75% minimum threshold, sorted by risk.</p>{data.lowAttendance.length ? <DataTable columns={lowCols} rows={data.lowAttendance} /> : <EmptyState icon={Users} title="No at-risk students" subtitle="Everyone is above threshold." />}</Card>
      </div>
      <Card className="mt-6 p-2"><div className="px-4 py-3"><h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Suspicious Behavior & Flagged Records</h3><p className="text-xs text-slate-500">Low-confidence verifications flagged for investigation.</p></div>{data.suspicious.length ? <DataTable columns={suspCols} rows={data.suspicious} /> : <EmptyState icon={ShieldAlert} title="No suspicious activity detected" />}</Card>
    </div>
  );
}
