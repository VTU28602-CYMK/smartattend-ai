import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiPut } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { timeAgo } from '../../lib/utils';

const TONE = {
  session: 'bg-indigo-100 text-indigo-500 dark:bg-indigo-500/15',
  leave: 'bg-violet-100 text-violet-500 dark:bg-violet-500/15',
  alert: 'bg-rose-100 text-rose-500 dark:bg-rose-500/15',
  system: 'bg-slate-100 text-slate-500 dark:bg-slate-800',
  attendance: 'bg-emerald-100 text-emerald-500 dark:bg-emerald-500/15',
};
const DEF = 'bg-slate-100 text-slate-500 dark:bg-slate-800';

export default function StudentNotifications() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetch = async () => { setLoading(true); try { setRows(await apiGet(`/api/notifications?user_id=${profile?.id}`)); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.id]);
  const markAll = async () => { for (const n of rows.filter(n => !n.read)) { try { await apiPut('/api/notifications', { id: n.id, read: true }); } catch {} } fetch(); };
  return (
    <div>
      <PageHeader title="Notifications" subtitle="Attendance alerts and updates."><Button variant="outline" onClick={markAll}><CheckCheck size={15} /> Mark all read</Button></PageHeader>
      <Card className="divide-y divide-slate-100 p-2 dark:divide-slate-800">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : rows.length === 0 ? <EmptyState icon={Bell} title="No notifications" subtitle="You're all caught up." /> : rows.map(n => (
          <div key={n.id} className={`flex items-start gap-3 px-3 py-3 ${n.read ? '' : 'bg-indigo-50/50 dark:bg-indigo-500/5'}`}>
            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${TONE[n.type] || DEF}`}>
              <span className="text-lg leading-none">•</span>
            </div>
            <div className="flex-1"><p className="text-sm font-medium text-slate-800 dark:text-slate-100">{n.title}</p><p className="text-xs text-slate-500">{n.message}</p><p className="mt-0.5 text-[10px] text-slate-400">{timeAgo(n.created_at)}</p></div>
            {!n.read && <Badge tone="indigo">New</Badge>}
          </div>
        ))}
      </Card>
    </div>
  );
}
