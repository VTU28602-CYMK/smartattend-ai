import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { role, institution_id, email } = req.query;
      let q = supabase.from('users').select('*').order('id', { ascending: true });
      if (role) q = q.eq('role', role);
      if (institution_id) q = q.eq('institution_id', institution_id);
      if (email) q = q.eq('email', email);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('users')
        .insert({ institution_id: b.institution_id, department_id: b.department_id, name: b.name, email: b.email, role: b.role, status: b.status || 'active', avatar_url: b.avatar_url || '', phone: b.phone || '' })
        .select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: b.actor_id || null, action: 'create_user', entity: 'users', entity_id: data.id, details: `Created ${b.role} ${b.name} (${b.email})`, device: b.device || 'web' });
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('users').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('users').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('users error:', err);
    res.status(500).json({ error: err.message });
  }
}
