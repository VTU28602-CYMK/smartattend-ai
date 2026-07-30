import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, Plus, Play, CheckCircle2, Radio, MapPin } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { METHOD_LABELS, deviceFingerprint, formatDateTime } from '../../lib/utils';
import { Field } from '../admin/AdminDepartments';

const METHODS = ['qr', 'face', 'nfc', 'proximity'];

export default function FacultySessions() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', course_id: '', verification_methods: ['qr'], location: '', scheduled_at: '' });

  const fetch = async () => { setLoading(true); try { const [s, c] = await Promise.all([apiGet(`/api/sessions?faculty_id=${profile?.id || 2}`), apiGet(`/api/courses?faculty_id=${profile?.id || 2}`)]); setRows(s); setCourses(c); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, [profile?.id]);

  const toggleMethod = (m) => setForm(f => ({ ...f, verification_methods: f.verification_methods.includes(m) ? f.verification_methods.filter(x => x !== m) : [...f.verification_methods, m] }));

  const create = async (e) => {
    e.preventDefault();
    const body = { ...form, faculty_id: profile?.id || 2, institution_id: profile?.institution_id || 1, course_id: form.course_id ? Number(form.course_id) : null, verification_methods: form.verification_methods.join(','), scheduled_at: form.scheduled_at || new Date().toISOString(), status: 'scheduled', geo_lat: 12.9716, geo_lng: 77.5946, geo_radius: 100, device: deviceFingerprint() };
    await apiPost('/api/sessions', body);
    setOpen(false); setForm({ title: '', course_id: '', verification_methods: ['qr'], location: '', scheduled_at: '' }); fetch();
  };
  const setStatus = async (id, status) => { await apiPut('/api/sessions', { id, status }); fetch(); };

  return (
    <div>
      <PageHeader title="Attendance Sessions" subtitle="Create and manage verification sessions for your classes."><Button onClick={() => setOpen(true)}><Plus size={16} /> New Session</Button></PageHeader>
      {loading ? <div className="flex justify-center py-20"><Spinner /></div> : rows.length === 0 ? (
        <Card className="p-2"><EmptyState icon={CalendarClock} title="No sessions yet" subtitle="Create your first attendance session." /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map(s => (
            <Card key={s.id} className="p-5">
              <div className="flex items-start justify-between">
                <div><p className="font-semibold text-slate-800 dark:text-slate-100">{s.title}</p><p className="text-xs text-slate-400">{formatDateTime(s.scheduled_at)}</p></div>
                <Badge status={s.status} dot>{s.status}</Badge>
              </div>
              {s.location && <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={13} /> {s.location}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(s.verification_methods || '').split(',').filter(Boolean).map(m => <Badge key={m} tone="indigo">{METHOD_LABELS[m] || m}</Badge>)}
              </div>
              <div className="mt-4 flex gap-2">
                {s.status === 'scheduled' && <Button size="sm" variant="success" onClick={() => setStatus(s.id, 'active')}><Play size={14} /> Activate</Button>}
                {s.status === 'active' && <Button size="sm" onClick={() => setStatus(s.id, 'completed')}><CheckCircle2 size={14} /> Complete</Button>}
                <Button size="sm" variant="outline" onClick={() => { sessionStorage.setItem('liveSession', s.id); navigate('/faculty/live'); }}><Radio size={14} /> Monitor</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="New Attendance Session" width="max-w-xl">
        <form onSubmit={create} className="space-y-4">
          <Field label="Session Title"><input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Data Structures — Lecture 7" className="input" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Course"><select value={form.course_id} onChange={e => setForm({ ...form, course_id: e.target.value })} className="input"><option value="">General</option>{courses.map(c => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></Field>
            <Field label="Location"><input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Room 204" className="input" /></Field>
          </div>
          <Field label="Verification Methods"><div className="flex flex-wrap gap-2">{METHODS.map(m => (<button type="button" key={m} onClick={() => toggleMethod(m)} className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${form.verification_methods.includes(m) ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>{METHOD_LABELS[m]}</button>))}</div></Field>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Create Session</Button></div>
        </form>
      </Modal>
    </div>
  );
}
