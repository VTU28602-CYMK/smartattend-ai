import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id, status } = req.query;
      let q = supabase.from('leave_requests').select('*').order('id', { ascending: false });
      if (user_id) q = q.eq('user_id', user_id);
      if (status) q = q.eq('status', status);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const { data, error } = await supabase.from('leave_requests')
        .insert({ user_id: b.user_id, type: b.type, from_date: b.from_date, to_date: b.to_date, reason: b.reason, status: 'pending', approver_id: null }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, status, approver_id } = req.body;
      const { data, error } = await supabase.from('leave_requests')
        .update({ status, approver_id }).eq('id', id).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ user_id: approver_id, action: status + '_leave', entity: 'leave_requests', entity_id: id, details: `Leave request ${status}`, device: 'web' });
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('leave_requests').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('leave error:', err);
    res.status(500).json({ error: err.message });
  }
}
