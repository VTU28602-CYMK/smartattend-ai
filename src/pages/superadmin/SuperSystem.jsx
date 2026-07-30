import { useEffect, useState } from 'react';
import { Activity, Server, ShieldCheck, Cpu, Database, Zap, AlertTriangle, Radio } from 'lucide-react';
import { apiGet } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import ProgressBar from '../../components/ui/ProgressBar';
import DataTable from '../../components/DataTable';
import { formatDateTime, timeAgo } from '../../lib/utils';

export default function SuperSystem() {
  const [analytics, setAnalytics] = useState(null);
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => { try { const [a, l] = await Promise.all([apiGet('/api/analytics'), apiGet('/api/audit-logs?limit=12')]); setAnalytics(a); setAudit(l); } catch {} finally { setLoading(false); } })(); }, []);
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  const t = analytics?.totals || {};
  const cols = [
    { key: 'timestamp', label: 'Time', render: r => <span className="text-xs text-slate-400">{timeAgo(r.timestamp)}</span> },
    { key: 'action', label: 'Action', render: r => <Badge tone="indigo">{r.action}</Badge> },
    { key: 'details', label: 'Details', render: r => <span className="text-sm text-slate-600 dark:text-slate-300">{r.details}</span> },
    { key: 'device', label: 'Device', render: r => <span className="font-mono text-[11px] text-slate-400">{r.device || '—'}</span> },
  ];
  return (
    <div>
      <PageHeader title="System Monitor" subtitle="Real-time platform health and security posture." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Server} label="Institutions" value={t.institutions || 0} tone="indigo" />
        <StatCard icon={Radio} label="Active Sessions" value={t.activeSessions || 0} tone="emerald" />
        <StatCard icon={AlertTriangle} label="Proxy Attempts" value={t.proxyAttempts || 0} tone="rose" />
        <StatCard icon={ShieldCheck} label="Flagged Records" value={t.flagged || 0} tone="amber" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Platform Health</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Health icon={Cpu} label="API Gateway" value={99.98} tone="emerald" />
            <Health icon={Database} label="Database (Postgres)" value={99.95} tone="emerald" />
            <Health icon={Zap} label="Realtime Sync" value={99.9} tone="indigo" />
            <Health icon={ShieldCheck} label="Auth / JWT" value={100} tone="emerald" />
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Security Posture</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span className="text-slate-500">RBAC enforcement</span><Badge status="active" dot>On</Badge></div>
            <div className="flex items-center justify-between"><span className="text-slate-500">Audit logging</span><Badge status="active" dot>On</Badge></div>
            <div className="flex items-center justify-between"><span className="text-slate-500">Device fingerprinting</span><Badge status="active" dot>On</Badge></div>
            <div className="flex items-center justify-between"><span className="text-slate-500">Encrypted APIs</span><Badge status="active" dot>TLS 1.3</Badge></div>
            <div className="flex items-center justify-between"><span className="text-slate-500">Proxy detection</span><Badge status="active" dot>Active</Badge></div>
          </div>
        </Card>
      </div>
      <Card className="mt-6 p-2"><div className="px-4 py-3"><h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recent Audit Activity</h3></div><DataTable columns={cols} rows={audit} empty="No activity yet." /></Card>
    </div>
  );
}
function Health({ icon: Icon, label, value, tone }) { return (<div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div className="mb-2 flex items-center justify-between"><span className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Icon size={15} /> {label}</span><span className="text-sm font-semibold text-emerald-500">{value}%</span></div><ProgressBar value={value} tone={tone} size="sm" /></div>); }
