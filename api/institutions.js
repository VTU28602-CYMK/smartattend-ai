import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { id } = req.query;
      let q = supabase.from('institutions').select('*').order('id', { ascending: true });
      if (id) q = q.eq('id', id);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { name, type, plan, status, city, country, min_attendance_pct, allowed_methods } = req.body;
      const { data, error } = await supabase.from('institutions')
        .insert({ name, type, plan: plan || 'growth', status: status || 'active', city, country, min_attendance_pct: min_attendance_pct || 75, allowed_methods: allowed_methods || 'qr,face,nfc,proximity' })
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('institutions').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('institutions').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('institutions error:', err);
    res.status(500).json({ error: err.message });
  }
}
