import { useEffect, useState } from 'react';
import { ScrollText, Search } from 'lucide-react';
import { apiGet } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import { formatDateTime } from '../../lib/utils';

export default function AdminAudit() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  useEffect(() => { (async () => { try { setRows(await apiGet('/api/audit-logs?limit=200')); } catch {} finally { setLoading(false); } })(); }, []);
  const shown = rows.filter(r => (r.action + r.details + r.entity).toLowerCase().includes(q.toLowerCase()));
  const cols = [
    { key: 'timestamp', label: 'Time', render: r => <span className="text-xs text-slate-400">{formatDateTime(r.timestamp)}</span> },
    { key: 'action', label: 'Action', render: r => <Badge tone="indigo">{r.action}</Badge> },
    { key: 'entity', label: 'Entity', render: r => <span className="text-xs text-slate-500">{r.entity}#{r.entity_id}</span> },
    { key: 'details', label: 'Details', render: r => <span className="text-sm text-slate-700 dark:text-slate-200">{r.details}</span> },
    { key: 'device', label: 'Device', render: r => <span className="font-mono text-[11px] text-slate-400">{r.device || '—'}</span> },
    { key: 'user_id', label: 'Actor', render: r => <span className="text-xs text-slate-400">User #{r.user_id || 'system'}</span> },
  ];
  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Immutable record of every security-relevant action." />
      <div className="mb-4 relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter actions, entities, details…" className="w-full max-w-md rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900" /></div>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : shown.length === 0 ? <EmptyState icon={ScrollText} title="No audit logs" /> : <DataTable columns={cols} rows={shown} />}
      </Card>
    </div>
  );
}
