import supabase from './db-client.js';
import crypto from 'crypto';

function makeToken() {
  return crypto.randomBytes(18).toString('hex').toUpperCase();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id, institution_id } = req.query;
      let q = supabase.from('qr_identities').select('*').order('id', { ascending: false });
      if (user_id) q = q.eq('user_id', user_id);
      if (institution_id) q = q.eq('institution_id', institution_id);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { user_id, institution_id } = req.body;
      const token = makeToken();
      const expires = new Date(Date.now() + 30 * 1000).toISOString(); // 30s dynamic
      const payload = { data: `${user_id}:${Date.now()}`, sig: crypto.createHmac('sha256', token).update(String(user_id)).digest('hex').slice(0, 12) };
      const { data, error } = await supabase.from('qr_identities')
        .insert({ user_id, institution_id, qr_token: token, encrypted_payload: JSON.stringify(payload), status: 'active', expires_at: expires })
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      // rotate: generate new token, expire old
      const { id } = req.body;
      const token = makeToken();
      const expires = new Date(Date.now() + 30 * 1000).toISOString();
      const { data, error } = await supabase.from('qr_identities')
        .update({ qr_token: token, status: 'active', expires_at: expires, encrypted_payload: JSON.stringify({ rotated: Date.now() }) })
        .eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('qr_identities').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('qr error:', err);
    res.status(500).json({ error: err.message });
  }
}
