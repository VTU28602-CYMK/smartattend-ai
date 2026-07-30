import { useEffect, useState } from 'react';
import { Building2, Plus, Users, TrendingUp, Building } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import { Field } from '../admin/AdminDepartments';

export default function SuperOrganizations() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'college', plan: 'growth', city: '', country: '' });
  const fetch = async () => { setLoading(true); try { setRows(await apiGet('/api/institutions')); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);
  const create = async (e) => { e.preventDefault(); await apiPost('/api/institutions', { ...form, status: 'trial', min_attendance_pct: 75, allowed_methods: 'qr,face,nfc,proximity' }); setOpen(false); setForm({ name: '', type: 'college', plan: 'growth', city: '', country: '' }); fetch(); };
  const toggle = async (r) => { await apiPut('/api/institutions', { id: r.id, status: r.status === 'active' ? 'suspended' : 'active' }); fetch(); };
  const total = rows.length;
  const active = rows.filter(r => r.status === 'active').length;
  return (
    <div>
      <PageHeader title="Organizations" subtitle="Multi-tenant management across all institutions."><Button onClick={() => setOpen(true)}><Plus size={16} /> New Organization</Button></PageHeader>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Building2} label="Total Orgs" value={total} tone="indigo" />
        <StatCard icon={TrendingUp} label="Active" value={active} tone="emerald" />
        <StatCard icon={Users} label="On Trial" value={rows.filter(r => r.status === 'trial').length} tone="amber" />
        <StatCard icon={Building} label="Suspended" value={rows.filter(r => r.status === 'suspended').length} tone="rose" />
      </div>
      <Card className="p-2">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={Building2} title="No organizations" /> : (
          <div className="grid gap-4 p-3 md:grid-cols-2 lg:grid-cols-3">
            {rows.map(r => (
              <div key={r.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-start justify-between"><div><p className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</p><p className="text-xs text-slate-400">{r.city}{r.city && r.country ? ', ' : ''}{r.country}</p></div><Badge status={r.status} dot>{r.status}</Badge></div>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Badge tone="violet">{r.plan}</Badge><Badge tone="slate">{r.type}</Badge></div>
                <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => toggle(r)}>{r.status === 'active' ? 'Suspend' : 'Activate'}</Button></div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New Organization">
        <form onSubmit={create} className="space-y-4">
          <Field label="Organization Name"><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type"><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input"><option value="college">College</option><option value="company">Company</option></select></Field>
            <Field label="Plan"><select value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })} className="input"><option value="starter">Starter</option><option value="growth">Growth</option><option value="enterprise">Enterprise</option></select></Field>
          </div>
          <div className="grid grid-cols-2 gap-3"><Field label="City"><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="input" /></Field><Field label="Country"><input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="input" /></Field></div>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Create</Button></div>
        </form>
      </Modal>
    </div>
  );
}
