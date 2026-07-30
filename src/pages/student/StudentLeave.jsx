import { useEffect, useState } from 'react';
import { CalendarOff, Plus, Check, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiPost } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../lib/utils';
import { Field } from '../admin/AdminDepartments';

const TYPES = ['sick', 'casual', 'academic', 'personal'];

export default function StudentLeave() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'sick', from_date: '', to_date: '', reason: '' });
  const fetch = async () => { setLoading(true); try { setRows(await apiGet(`/api/leave-requests?user_id=${profile?.id}`)); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.id]);
  const submit = async (e) => { e.preventDefault(); await apiPost('/api/leave-requests', { ...form, user_id: profile?.id }); setOpen(false); setForm({ type: 'sick', from_date: '', to_date: '', reason: '' }); fetch(); };
  const cols = [
    { key: 'type', label: 'Type', render: r => <Badge tone="violet">{r.type}</Badge> },
    { key: 'from_date', label: 'Dates', render: r => <span className="text-xs text-slate-500">{formatDate(r.from_date)} → {formatDate(r.to_date)}</span> },
    { key: 'reason', label: 'Reason', render: r => <span className="text-sm text-slate-600 dark:text-slate-300">{r.reason}</span> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
  ];
  return (
    <div>
      <PageHeader title="Leave Requests" subtitle="Submit and track your leave applications."><Button onClick={() => setOpen(true)}><Plus size={16} /> Request Leave</Button></PageHeader>
      <Card className="p-2">{loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={CalendarOff} title="No leave requests" subtitle="Submit a request to get started." /> : <DataTable columns={cols} rows={rows} />}</Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Request Leave">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Type"><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input">{TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="From"><input type="date" required value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value })} className="input" /></Field>
            <Field label="To"><input type="date" required value={form.to_date} onChange={e => setForm({ ...form, to_date: e.target.value })} className="input" /></Field>
          </div>
          <Field label="Reason"><textarea required value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} className="input" /></Field>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Submit Request</Button></div>
        </form>
      </Modal>
    </div>
  );
}
