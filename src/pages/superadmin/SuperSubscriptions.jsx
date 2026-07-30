import { useEffect, useState } from 'react';
import { Crown, DollarSign, TrendingUp, Users } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../lib/utils';

export default function SuperSubscriptions() {
  const [rows, setRows] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetch = async () => { setLoading(true); try { const [s, i] = await Promise.all([apiGet('/api/subscriptions'), apiGet('/api/institutions')]); setRows(s); setInstitutions(i); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);
  const orgName = (id) => institutions.find(o => o.id === id)?.name || `Org #${id}`;
  const mrr = rows.filter(r => r.status === 'active' && r.billing_cycle === 'monthly').reduce((s, r) => s + (r.price || 0), 0);
  const arr = rows.filter(r => r.status === 'active' && r.billing_cycle === 'yearly').reduce((s, r) => s + (r.price || 0), 0);
  const totalSeats = rows.reduce((s, r) => s + (r.seats || 0), 0);
  const cycle = async (r) => { await apiPut('/api/subscriptions', { id: r.id, billing_cycle: r.billing_cycle === 'monthly' ? 'yearly' : 'monthly' }); fetch(); };
  const cols = [
    { key: 'institution_id', label: 'Organization', render: r => <span className="font-medium text-slate-800 dark:text-slate-100">{orgName(r.institution_id)}</span> },
    { key: 'plan', label: 'Plan', render: r => <Badge tone="violet">{r.plan}</Badge> },
    { key: 'seats', label: 'Seats', render: r => r.seats },
    { key: 'price', label: 'Price', render: r => <span className="font-semibold text-slate-700 dark:text-slate-200">${r.price}</span> },
    { key: 'billing_cycle', label: 'Cycle', render: r => <button onClick={() => cycle(r)} className="text-xs text-indigo-500 hover:underline">{r.billing_cycle}</button> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} dot>{r.status}</Badge> },
    { key: 'renews_at', label: 'Renews', render: r => <span className="text-xs text-slate-400">{formatDate(r.renews_at)}</span> },
  ];
  return (
    <div>
      <PageHeader title="Subscriptions" subtitle="Plan control and revenue across all organizations." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={DollarSign} label="Monthly Recurring" value={`$${mrr.toLocaleString()}`} tone="emerald" />
        <StatCard icon={TrendingUp} label="Annual Contracts" value={`$${arr.toLocaleString()}`} tone="indigo" />
        <StatCard icon={Users} label="Total Seats" value={totalSeats.toLocaleString()} tone="cyan" />
        <StatCard icon={Crown} label="Active Subs" value={rows.filter(r => r.status === 'active').length} tone="violet" />
      </div>
      <Card className="p-2">{loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={Crown} title="No subscriptions" /> : <DataTable columns={cols} rows={rows} />}</Card>
    </div>
  );
}
