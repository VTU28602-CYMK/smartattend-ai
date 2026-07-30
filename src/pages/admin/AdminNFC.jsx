import { useEffect, useState } from 'react';
import { CreditCard, Plus, Lock, Trash2, Nfc } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../lib/utils';

export default function AdminNFC() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { setLoading(true); try { const [c, u] = await Promise.all([apiGet('/api/nfc-cards'), apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`)]); setRows(c); setUsers(u); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.institution_id]);
  const userName = (id) => users.find(u => u.id === id)?.name || `User #${id}`;
  const issue = async (userId) => { await apiPost('/api/nfc-cards', { user_id: userId }); fetch(); };
  const setStatus = async (id, status) => { await apiPut('/api/nfc-cards', { id, status }); fetch(); };
  const del = async (id) => { if (!confirm('Delete this NFC card?')) return; await apiDelete('/api/nfc-cards', { id }); fetch(); };

  const cols = [
    { key: 'user', label: 'User', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{userName(r.user_id)}</span> },
    { key: 'card_uid', label: 'Card UID', render: r => <span className="font-mono text-xs text-slate-500">{r.card_uid}</span> },
    { key: 'encrypted_id', label: 'Encrypted ID', render: r => <span className="font-mono text-xs text-slate-400">{r.encrypted_id?.slice(0, 16)}…</span> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
    { key: 'issued_at', label: 'Issued', render: r => <span className="text-xs text-slate-400">{formatDate(r.issued_at)}</span> },
    { key: 'actions', label: '', render: r => (
      <div className="flex justify-end gap-1">
        <button onClick={() => setStatus(r.id, r.status === 'active' ? 'locked' : 'active')} title="Lock/Unlock" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"><Lock size={15} /></button>
        <button onClick={() => del(r.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"><Trash2 size={15} /></button>
      </div>
    ) },
  ];
  return (
    <div>
      <PageHeader title="NFC Smart Cards" subtitle="Issue encrypted NFC ID cards for tap-to-attend."><Button onClick={() => { const u = users.filter(u => u.role === 'student'); if (u[0]) issue(u[0].id); }}><Plus size={16} /> Issue Card</Button></PageHeader>
      <Card className="mb-4 p-4"><div className="flex items-center gap-3 rounded-xl bg-cyan-50 px-4 py-3 text-sm text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300"><Nfc size={18} /> Each card stores a SHA-256 encrypted identity. Tap-to-attend requires the card to be within BLE range.</div></Card>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={CreditCard} title="No NFC cards" subtitle="Issue encrypted smart cards to users." /> : <DataTable columns={cols} rows={rows} />}
      </Card>
    </div>
  );
}
