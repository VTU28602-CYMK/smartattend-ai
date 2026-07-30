import { useEffect, useState } from 'react';
import { FileCheck, Check, X, ShieldAlert, CalendarOff } from 'lucide-react';
import { apiGet, apiPut } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../lib/utils';

export default function FacultyExceptions() {
  const { profile } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [users, setUsers] = useState([]);
  const [proxy, setProxy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('leaves');

  const fetch = async () => {
    setLoading(true);
    try { const [l, u, p] = await Promise.all([apiGet('/api/leave-requests?status=pending'), apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`), apiGet('/api/proxy-attempts?limit=50')]); setLeaves(l); setUsers(u); setProxy(p); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [profile?.institution_id]);
  const userName = (id) => users.find(u => u.id === id)?.name || `User #${id}`;
  const decide = async (id, status) => { await apiPut('/api/leave-requests', { id, status, approver_id: profile?.id }); fetch(); };

  const leaveCols = [
    { key: 'user', label: 'Student', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{userName(r.user_id)}</span> },
    { key: 'type', label: 'Type', render: r => <Badge tone="violet">{r.type}</Badge> },
    { key: 'from_date', label: 'Dates', render: r => <span className="text-xs text-slate-500">{formatDate(r.from_date)} → {formatDate(r.to_date)}</span> },
    { key: 'reason', label: 'Reason', render: r => <span className="text-sm text-slate-600 dark:text-slate-300">{r.reason}</span> },
    { key: 'actions', label: '', render: r => (<div className="flex justify-end gap-2"><Button size="sm" variant="success" onClick={() => decide(r.id, 'approved')}><Check size={14} /> Approve</Button><Button size="sm" variant="danger" onClick={() => decide(r.id, 'rejected')}><X size={14} /> Reject</Button></div>) },
  ];
  const proxyCols = [
    { key: 'user', label: 'Student', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{userName(r.user_id)}</span> },
    { key: 'reason', label: 'Reason', render: r => <span className="text-sm text-slate-600 dark:text-slate-300">{r.reason}</span> },
    { key: 'location', label: 'Location', render: r => <span className="text-xs text-slate-500">{r.location || '—'}</span> },
    { key: 'blocked', label: 'Status', render: r => <Badge status={r.blocked ? 'flagged' : 'pending'} dot>{r.blocked ? 'Blocked' : 'Flagged'}</Badge> },
  ];
  return (
    <div>
      <PageHeader title="Exceptions & Approvals" subtitle="Approve leave requests and review flagged proxy attempts." />
      <div className="mb-4 flex gap-2">
        <button onClick={() => setTab('leaves')} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${tab === 'leaves' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}><CalendarOff size={15} /> Leave Requests <Badge tone="amber">{leaves.length}</Badge></button>
        <button onClick={() => setTab('proxy')} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${tab === 'proxy' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}><ShieldAlert size={15} /> Proxy Attempts <Badge tone="rose">{proxy.length}</Badge></button>
      </div>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : tab === 'leaves' ? (leaves.length === 0 ? <EmptyState icon={FileCheck} title="No pending leave requests" /> : <DataTable columns={leaveCols} rows={leaves} />) : (proxy.length === 0 ? <EmptyState icon={ShieldAlert} title="No proxy attempts detected" subtitle="Everything looks clean." /> : <DataTable columns={proxyCols} rows={proxy} />)}
      </Card>
    </div>
  );
}
