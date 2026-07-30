import { useEffect, useState } from 'react';
import { History, TrendingUp, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import DataTable from '../../components/DataTable';
import ProgressBar from '../../components/ui/ProgressBar';
import { METHOD_LABELS, formatDateTime } from '../../lib/utils';

export default function StudentHistory() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => { try { setRows(await apiGet(`/api/attendance?user_id=${profile?.id}&limit=100`)); } catch {} finally { setLoading(false); } })(); }, [profile?.id]);
  const present = rows.filter(r => r.status === 'present').length;
  const late = rows.filter(r => r.status === 'late').length;
  const flagged = rows.filter(r => r.flagged).length;
  const total = rows.length;
  const rate = total ? Math.round(((present + late) / total) * 100) : 0;
  const cols = [
    { key: 'timestamp', label: 'Date & Time', render: r => <span className="text-sm text-slate-700 dark:text-slate-200">{formatDateTime(r.timestamp)}</span> },
    { key: 'method', label: 'Method', render: r => <Badge tone="indigo">{METHOD_LABELS[r.method]}</Badge> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
    { key: 'confidence_score', label: 'Confidence', render: r => <span className="font-mono text-xs text-slate-500">{((r.confidence_score || 1) * 100).toFixed(0)}%</span> },
    { key: 'session_token', label: 'Session', render: r => <span className="font-mono text-[11px] text-slate-400">{r.session_token?.slice(0, 12) || '—'}</span> },
  ];
  return (
    <div>
      <PageHeader title="Attendance History" subtitle="Your complete verification record and attendance percentage." />
      <div className="mb-6 grid gap-4 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Attendance Rate" value={`${rate}%`} tone={rate >= 75 ? 'emerald' : 'rose'} />
        <StatCard icon={CheckCircle2} label="Present" value={present} tone="indigo" />
        <StatCard icon={Clock} label="Late / Flagged" value={late + flagged} tone="amber" />
        <StatCard icon={History} label="Total Records" value={total} tone="violet" />
      </div>
      <Card className="p-5"><div className="mb-4"><div className="mb-1 flex justify-between text-sm"><span className="font-medium text-slate-700 dark:text-slate-200">Minimum required: 75%</span><span className={`font-semibold ${rate >= 75 ? 'text-emerald-500' : 'text-rose-500'}`}>{rate >= 75 ? 'On track' : 'Below threshold'}</span></div><ProgressBar value={rate} tone={rate >= 75 ? 'emerald' : 'rose'} /></div></Card>
      <Card className="mt-6 p-2">{loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={History} title="No attendance records" subtitle="Your verifications will appear here." /> : <DataTable columns={cols} rows={rows} />}</Card>
    </div>
  );
}
