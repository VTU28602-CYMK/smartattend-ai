import { useEffect, useState } from 'react';
import { QrCode, RefreshCw, Trash2, Plus, KeyRound } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import { timeAgo } from '../../lib/utils';

export default function AdminQR() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { setLoading(true); try { const [q, u] = await Promise.all([apiGet(`/api/qr-identities?institution_id=${profile?.institution_id || 1}`), apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`)]); setRows(q); setUsers(u); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.institution_id]);

  const userName = (id) => users.find(u => u.id === id)?.name || `User #${id}`;
  const issue = async (userId) => { await apiPost('/api/qr-identities', { user_id: userId, institution_id: profile?.institution_id || 1 }); fetch(); };
  const rotate = async (id) => { await apiPut('/api/qr-identities', { id }); fetch(); };
  const del = async (id) => { if (!confirm('Revoke this QR identity?')) return; await apiDelete('/api/qr-identities', { id }); fetch(); };

  const cols = [
    { key: 'user', label: 'User', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{userName(r.user_id)}</span> },
    { key: 'qr_token', label: 'Token', render: r => <span className="font-mono text-xs text-slate-500">{r.qr_token?.slice(0, 20)}…</span> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
    { key: 'expires_at', label: 'Expires', render: r => <span className="text-xs text-slate-400">{timeAgo(r.expires_at)}</span> },
    { key: 'actions', label: '', render: r => (
      <div className="flex justify-end gap-1">
        <button onClick={() => rotate(r.id)} title="Rotate" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-500 dark:hover:bg-slate-800"><RefreshCw size={15} /></button>
        <button onClick={() => del(r.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"><Trash2 size={15} /></button>
      </div>
    ) },
  ];
  return (
    <div>
      <PageHeader title="QR Identities" subtitle="Issue and rotate encrypted dynamic QR identities for users."><Button onClick={() => { const u = users.filter(u => u.role === 'student'); if (u[0]) issue(u[0].id); }}><Plus size={16} /> Issue to first student</Button></PageHeader>
      <Card className="mb-4 p-4"><div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"><KeyRound size={18} /> QR tokens are HMAC-signed, rotate every 30 seconds, and reject duplicate scans per session.</div></Card>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={QrCode} title="No QR identities" subtitle="Issue encrypted QR identities to users." /> : <DataTable columns={cols} rows={rows} />}
      </Card>
    </div>
  );
}
