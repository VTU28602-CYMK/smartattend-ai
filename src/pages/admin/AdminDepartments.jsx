import { useEffect, useState } from 'react';
import { Building2, Plus, Trash2, Pencil } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/ui/EmptyState';

export default function AdminDepartments() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', head_name: '' });

  const fetch = async () => { setLoading(true); try { setRows(await apiGet(`/api/departments?institution_id=${profile?.institution_id || 1}`)); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.institution_id]);

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, institution_id: profile?.institution_id || 1 };
    if (edit) await apiPut('/api/departments', { id: edit.id, ...body });
    else await apiPost('/api/departments', body);
    setOpen(false); setEdit(null); setForm({ name: '', code: '', head_name: '' }); fetch();
  };
  const del = async (id) => { if (!confirm('Delete this department?')) return; await apiDelete('/api/departments', { id }); fetch(); };

  const cols = [
    { key: 'name', label: 'Department', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{r.name}</span> },
    { key: 'code', label: 'Code', render: r => <Badge tone="indigo">{r.code}</Badge> },
    { key: 'head_name', label: 'Head', render: r => r.head_name || '—' },
    { key: 'actions', label: '', render: r => (
      <div className="flex justify-end gap-1">
        <button onClick={() => { setEdit(r); setForm({ name: r.name, code: r.code, head_name: r.head_name || '' }); setOpen(true); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-500 dark:hover:bg-slate-800"><Pencil size={15} /></button>
        <button onClick={() => del(r.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"><Trash2 size={15} /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader title="Departments" subtitle="Manage academic and organizational departments."><Button onClick={() => { setEdit(null); setForm({ name: '', code: '', head_name: '' }); setOpen(true); }}><Plus size={16} /> Add Department</Button></PageHeader>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={Building2} title="No departments yet" subtitle="Create your first department." /> : <DataTable columns={cols} rows={rows} />}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title={edit ? 'Edit Department' : 'New Department'}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Department Name"><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="Code"><input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. CSE" className="input" /></Field>
          <Field label="Department Head"><input value={form.head_name} onChange={e => setForm({ ...form, head_name: e.target.value })} className="input" /></Field>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}

export function Field({ label, children }) { return (<div><label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">{label}</label>{children}</div>); }
