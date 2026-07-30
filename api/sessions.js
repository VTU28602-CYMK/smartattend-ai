import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { institution_id, faculty_id, status } = req.query;
      let q = supabase.from('sessions').select('*').order('id', { ascending: false });
      if (institution_id) q = q.eq('institution_id', institution_id);
      if (faculty_id) q = q.eq('faculty_id', faculty_id);
      if (status) q = q.eq('status', status);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const token = b.session_token || ('S-' + Date.now().toString(36).toUpperCase());
      const payload = {
        course_id: b.course_id, faculty_id: b.faculty_id, institution_id: b.institution_id,
        title: b.title, scheduled_at: b.scheduled_at, status: b.status || 'scheduled',
        location: b.location || '', geo_lat: b.geo_lat || 0, geo_lng: b.geo_lng || 0,
        geo_radius: b.geo_radius || 100, verification_methods: b.verification_methods || 'qr',
        expected_count: b.expected_count || 0, session_token: token
      };
      const { data, error } = await supabase.from('sessions').insert(payload).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: b.faculty_id, action: 'create_session', entity: 'sessions', entity_id: data.id, details: `Created session ${b.title} (${b.verification_methods})`, device: b.device || 'web' });
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('sessions').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('sessions').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('sessions error:', err);
    res.status(500).json({ error: err.message });
  }
}
