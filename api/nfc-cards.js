import supabase from './db-client.js';
import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id } = req.query;
      let q = supabase.from('nfc_cards').select('*').order('id', { ascending: true });
      if (user_id) q = q.eq('user_id', user_id);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { user_id } = req.body;
      const card_uid = 'NFC-' + crypto.randomBytes(4).toString('hex').toUpperCase();
      const encrypted_id = crypto.createHash('sha256').update(card_uid + ':' + user_id).digest('hex');
      const { data, error } = await supabase.from('nfc_cards')
        .insert({ user_id, card_uid, encrypted_id, status: 'active', issued_at: new Date().toISOString() }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('nfc_cards').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { error } = await supabase.from('nfc_cards').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('nfc error:', err);
    res.status(500).json({ error: err.message });
  }
}
