import { useEffect, useState } from 'react';
import { Users, Plus, Trash2, Search, ShieldCheck } from 'lucide-react';
import { apiGet, apiPost, apiDelete, apiPut } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import { ROLE_LABELS, deviceFingerprint } from '../../lib/utils';
import { Field } from './AdminDepartments';

const ROLES = ['admin', 'faculty', 'student'];

export default function AdminUsers() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ name: '', email: '', role: 'student', department_id: '' });

  const fetch = async () => {
    setLoading(true);
    try {
      const [u, d] = await Promise.all([apiGet(`/api/users?institution_id=${profile?.institution_id || 1}`), apiGet(`/api/departments?institution_id=${profile?.institution_id || 1}`)]);
      setRows(u); setDepts(d);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [profile?.institution_id]);

  const create = async (e) => {
    e.preventDefault();
    await apiPost('/api/users', { ...form, institution_id: profile?.institution_id || 1, department_id: form.department_id ? Number(form.department_id) : null, status: 'active', device: deviceFingerprint() });
    setOpen(false); setForm({ name: '', email: '', role: 'student', department_id: '' }); fetch();
  };
  const toggle = async (u) => { await apiPut('/api/users', { id: u.id, status: u.status === 'active' ? 'suspended' : 'active' }); fetch(); };
  const del = async (id) => { if (!confirm('Remove this user?')) return; await apiDelete('/api/users', { id }); fetch(); };

  const shown = rows.filter(u => (filter === 'all' || u.role === filter) && (u.name?.toLowerCase().includes(q.toLowerCase()) || u.email?.toLowerCase().includes(q.toLowerCase())));
  const cols = [
    { key: 'name', label: 'User', render: r => <div className="flex items-center gap-3"><Avatar name={r.name} size={32} /><div><p className="font-medium text-slate-800 dark:text-slate-100">{r.name}</p><p className="text-xs text-slate-400">{r.email}</p></div></div> },
    { key: 'role', label: 'Role', render: r => <Badge tone={r.role === 'admin' ? 'indigo' : r.role === 'faculty' ? 'cyan' : 'slate'}>{ROLE_LABELS[r.role]}</Badge> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
    { key: 'actions', label: '', render: r => (
      <div className="flex justify-end gap-2 text-xs">
        <button onClick={() => toggle(r)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">{r.status === 'active' ? 'Suspend' : 'Activate'}</button>
        <button onClick={() => del(r.id)} className="rounded-lg px-2 py-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">Remove</button>
      </div>
    ) },
  ];
  return (
    <div>
      <PageHeader title="User Management" subtitle="Manage admins, faculty, and students across the institution."><Button onClick={() => setOpen(true)}><Plus size={16} /> Add User</Button></PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users…" className="w-56 rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900" /></div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-900">
          <option value="all">All roles</option>
          {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </select>
      </div>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : shown.length === 0 ? <EmptyState icon={Users} title="No users found" /> : <DataTable columns={cols} rows={shown} />}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Add User">
        <form onSubmit={create} className="space-y-4">
          <Field label="Full Name"><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Email"><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role"><select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="input">{ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</select></Field>
            <Field label="Department"><select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })} className="input"><option value="">None</option>{depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
          </div>
          <p className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-[11px] text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"><ShieldCheck size={13} /> A user account is created with RBAC scoped to their role.</p>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Create User</Button></div>
        </form>
      </Modal>
    </div>
  );
}
