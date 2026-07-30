import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { session_id, user_id, limit } = req.query;
      let q = supabase.from('attendance_records').select('*').order('id', { ascending: false });
      if (session_id) q = q.eq('session_id', session_id);
      if (user_id) q = q.eq('user_id', user_id);
      if (limit) q = q.limit(parseInt(limit, 10)); else q = q.limit(500);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      // Reject duplicate scans within the same session for the same user
      const { data: existing } = await supabase.from('attendance_records')
        .select('id').eq('session_id', b.session_id).eq('user_id', b.user_id).limit(1);
      if (existing && existing.length) {
        return res.status(409).json({ error: 'Duplicate scan rejected', code: 'DUPLICATE' });
      }
      const flagged = (b.confidence_score != null && b.confidence_score < 0.8) || b.flagged === true;
      const rec = {
        session_id: b.session_id, user_id: b.user_id, method: b.method,
        status: flagged ? 'flagged' : (b.status || 'present'),
        timestamp: new Date().toISOString(), location: b.location || '',
        device_info: b.device_info || '', session_token: b.session_token || '',
        confidence_score: b.confidence_score != null ? b.confidence_score : 1, flagged
      };
      const { data, error } = await supabase.from('attendance_records').insert(rec).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: b.user_id, action: 'mark_attendance', entity: 'attendance_records', entity_id: data.id, details: `Attendance via ${b.method}${flagged ? ' (FLAGGED)' : ''}`, device: b.device_info || 'web' });
      if (flagged) {
        await supabase.from('proxy_attempts').insert({ user_id: b.user_id, session_id: b.session_id, reason: `Low confidence ${(b.confidence_score||0).toFixed(2)} via ${b.method}`, device_info: b.device_info || '', location: b.location || '', blocked: false });
      }
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('attendance_records').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('attendance_records').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('attendance error:', err);
    res.status(500).json({ error: err.message });
  }
}
