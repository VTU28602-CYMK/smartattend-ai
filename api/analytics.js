import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const [{ data: records }, { data: sessions }, { data: users }, { data: proxy }, { data: institutions }] = await Promise.all([
      supabase.from('attendance_records').select('*'),
      supabase.from('sessions').select('*'),
      supabase.from('users').select('*'),
      supabase.from('proxy_attempts').select('*'),
      supabase.from('institutions').select('*'),
    ]);

    const recs = records || [];
    const present = recs.filter(r => r.status === 'present').length;
    const late = recs.filter(r => r.status === 'late').length;
    const flagged = recs.filter(r => r.flagged).length;
    const overallRate = recs.length ? Math.round(((present + late) / recs.length) * 100) : 0;

    // last 7 days trend
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayRecs = recs.filter(r => (r.timestamp || '').slice(0, 10) === key);
      const dayPresent = dayRecs.filter(r => r.status === 'present' || r.status === 'late').length;
      days.push({ date: key, label: d.toLocaleDateString('en', { weekday: 'short' }), rate: dayRecs.length ? Math.round((dayPresent / dayRecs.length) * 100) : 0, total: dayRecs.length });
    }

    // method distribution
    const methods = { qr: 0, face: 0, nfc: 0, proximity: 0, manual: 0 };
    recs.forEach(r => { if (methods[r.method] != null) methods[r.method]++; });

    // attendance by department
    const deptMap = {};
    (users || []).forEach(u => {
      const d = u.department_id || 'none';
      if (!deptMap[d]) deptMap[d] = { present: 0, total: 0 };
    });
    recs.forEach(r => {
      const u = (users || []).find(x => x.id === r.user_id);
      const d = (u && u.department_id) || 'none';
      if (!deptMap[d]) deptMap[d] = { present: 0, total: 0 };
      deptMap[d].total++;
      if (r.status === 'present' || r.status === 'late') deptMap[d].present++;
    });

    // low attendance students (below 75%)
    const perUser = {};
    recs.forEach(r => { if (!perUser[r.user_id]) perUser[r.user_id] = { present: 0, total: 0 }; perUser[r.user_id].total++; if (r.status === 'present' || r.status === 'late') perUser[r.user_id].present++; });
    const students = (users || []).filter(u => u.role === 'student');
    const lowAttendance = students.map(s => {
      const st = perUser[s.id] || { present: 0, total: 0 };
      const rate = st.total ? Math.round((st.present / st.total) * 100) : 0;
      return { id: s.id, name: s.name, email: s.email, rate, total: st.total, shortage: rate < 75 };
    }).filter(x => x.total > 0).sort((a, b) => a.rate - b.rate).slice(0, 12);

    // suspicious behavior: repeated flagged / low confidence
    const suspicious = recs.filter(r => r.flagged || (r.confidence_score != null && r.confidence_score < 0.8)).slice(0, 20);

    return res.status(200).json({
      totals: { records: recs.length, present, late, flagged, overallRate, sessions: (sessions || []).length, activeSessions: (sessions || []).filter(s => s.status === 'active').length, students: students.length, proxyAttempts: (proxy || []).length, institutions: (institutions || []).length },
      trend: days,
      methods: Object.entries(methods).filter(([, v]) => v > 0).map(([k, v]) => ({ method: k, count: v })),
      byDepartment: Object.entries(deptMap).map(([k, v]) => ({ department: k, rate: v.total ? Math.round((v.present / v.total) * 100) : 0, total: v.total })),
      lowAttendance,
      suspicious,
      proxyAttempts: (proxy || []).slice(0, 12),
    });
  } catch (err) {
    console.error('analytics error:', err);
    res.status(500).json({ error: err.message });
  }
}
