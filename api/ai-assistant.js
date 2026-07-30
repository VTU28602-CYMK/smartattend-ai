import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { message } = req.body || {};
    const q = (message || '').toLowerCase().trim();
    if (!q) return res.status(200).json({ reply: 'Please ask me something about attendance.' });

    const [{ data: records }, { data: sessions }, { data: users }, { data: proxy }, { data: institutions }] = await Promise.all([
      supabase.from('attendance_records').select('*'),
      supabase.from('sessions').select('*'),
      supabase.from('users').select('*'),
      supabase.from('proxy_attempts').select('*'),
      supabase.from('institutions').select('*'),
    ]);
    const recs = records || [];
    const studs = (users || []).filter(u => u.role === 'student');
    const present = recs.filter(r => r.status === 'present' || r.status === 'late').length;
    const rate = recs.length ? Math.round((present / recs.length) * 100) : 0;

    const has = (...k) => k.some(w => q.includes(w));

    let reply = '';
    let data = null;
    let kind = 'text';

    if (has('hello', 'hi ', 'hey', 'help', 'what can you')) {
      reply = `Hello! I'm your SmartAttend AI assistant. I can answer questions about attendance rates, proxy attempts, low-attendance students, active sessions, and generate reports. Try: "What is the overall attendance rate?", "Show students with low attendance", "Any proxy attempts today?", or "Generate a report".`;
    } else if (has('overall', 'attendance rate', 'attendance percentage', 'how is attendance')) {
      reply = `The overall attendance rate across all records is ${rate}% (${present} present out of ${recs.length} total records). There are ${(sessions||[]).length} sessions and ${studs.length} students enrolled.`;
      data = { rate, present, total: recs.length };
      kind = 'stat';
    } else if (has('proxy', 'suspicious', 'fraud', 'cheat')) {
      const list = (proxy || []).slice(0, 8);
      reply = `I detected ${(proxy||[]).length} proxy/suspicious attempt(s) in total. The most recent ${list.length} involve low-confidence verifications or flagged scans. These are logged with device and location info for investigation.`;
      data = list;
      kind = 'proxy';
    } else if (has('low attendance', 'shortage', 'at risk', 'below', 'low')) {
      const perUser = {};
      recs.forEach(r => { if (!perUser[r.user_id]) perUser[r.user_id] = { p: 0, t: 0 }; perUser[r.user_id].t++; if (r.status === 'present' || r.status === 'late') perUser[r.user_id].p++; });
      const low = studs.map(s => { const st = perUser[s.id] || { p: 0, t: 0 }; const r = st.t ? Math.round((st.p / st.t) * 100) : 0; return { name: s.name, rate: r, total: st.t }; }).filter(x => x.total > 0 && x.rate < 75).sort((a, b) => a.rate - b.rate);
      reply = low.length ? `${low.length} student(s) are below the 75% minimum threshold and at risk of shortage. Top concerns: ${low.slice(0, 5).map(x => `${x.name} (${x.rate}%)`).join(', ')}.` : `Great news — no students are currently below the 75% attendance threshold.`;
      data = low;
      kind = 'low';
    } else if (has('active session', 'today', 'live', 'ongoing', 'current')) {
      const active = (sessions || []).filter(s => s.status === 'active');
      reply = active.length ? `There ${active.length === 1 ? 'is' : 'are'} ${active.length} active session(s) right now: ${active.map(s => s.title).join(', ')}.` : `There are no active sessions at the moment. ${(sessions||[]).filter(s => s.status === 'scheduled').length} session(s) are scheduled.`;
      data = active;
      kind = 'sessions';
    } else if (has('report', 'summary', 'generate')) {
      const flagged = recs.filter(r => r.flagged).length;
      reply = `\u2265 Attendance Report \u2264\n\n• Overall attendance rate: ${rate}%\n• Total attendance records: ${recs.length}\n• Present/late: ${present}\n• Flagged records: ${flagged}\n• Proxy attempts detected: ${(proxy||[]).length}\n• Active sessions: ${(sessions||[]).filter(s => s.status === 'active').length}\n• Total students: ${studs.length}\n• Institutions monitored: ${(institutions||[]).length}\n\nRecommendation: ${rate >= 85 ? 'Attendance is healthy.' : rate >= 75 ? 'Attendance is acceptable but monitor at-risk students.' : 'Attendance is below target — intervene with low-attendance students and review proxy attempts.'}`;
      data = { rate, records: recs.length, flagged, proxy: (proxy||[]).length };
      kind = 'report';
    } else if (has('session', 'how many session')) {
      reply = `There are ${(sessions||[]).length} session(s) in total — ${(sessions||[]).filter(s=>s.status==='active').length} active, ${(sessions||[]).filter(s=>s.status==='scheduled').length} scheduled, and ${(sessions||[]).filter(s=>s.status==='completed').length} completed.`;
      data = sessions;
      kind = 'sessions';
    } else if (has('method', 'qr', 'face', 'nfc', 'verification')) {
      const m = { qr: 0, face: 0, nfc: 0, proximity: 0, manual: 0 };
      recs.forEach(r => { if (m[r.method] != null) m[r.method]++; });
      reply = `Verification method breakdown: QR ${m.qr}, Face ${m.face}, NFC ${m.nfc}, Proximity ${m.proximity}, Manual ${m.manual}. Multi-factor verification is enforced per session policy.`;
      data = Object.entries(m).map(([k, v]) => ({ method: k, count: v }));
      kind = 'methods';
    } else {
      reply = `I can help with attendance insights. Overall rate is ${rate}% across ${recs.length} records. You can ask about proxy attempts, low-attendance students, active sessions, verification methods, or request a report.`;
      data = { rate, total: recs.length };
      kind = 'stat';
    }

    return res.status(200).json({ reply, data, kind });
  } catch (err) {
    console.error('ai-assistant error:', err);
    res.status(500).json({ error: err.message });
  }
}
