import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { institution_id } = req.query;
      let q = supabase.from('subscriptions').select('*').order('id', { ascending: false });
      if (institution_id) q = q.eq('institution_id', institution_id);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const b = req.body;
      const started = new Date().toISOString();
      const renew = new Date(Date.now() + (b.billing_cycle === 'yearly' ? 365 : 30) * 86400000).toISOString();
      const { data, error } = await supabase.from('subscriptions')
        .insert({ institution_id: b.institution_id, plan: b.plan, seats: b.seats, price: b.price, status: b.status || 'active', billing_cycle: b.billing_cycle || 'monthly', started_at: started, renews_at: renew }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('subscriptions').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('subscriptions').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('subscriptions error:', err);
    res.status(500).json({ error: err.message });
  }
}
