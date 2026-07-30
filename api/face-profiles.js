import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id } = req.query;
      let q = supabase.from('face_profiles').select('*');
      if (user_id) q = q.eq('user_id', user_id);
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { user_id, confidence_baseline, liveness_score, sample_count } = req.body;
      const { data: existing } = await supabase.from('face_profiles').select('id').eq('user_id', user_id).limit(1);
      if (existing && existing.length) {
        const { data, error } = await supabase.from('face_profiles')
          .update({ registered: true, confidence_baseline: confidence_baseline ?? 0.92, liveness_score: liveness_score ?? 0.95, last_verified: new Date().toISOString(), sample_count: sample_count ?? 1 })
          .eq('user_id', user_id).select().single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      const { data, error } = await supabase.from('face_profiles')
        .insert({ user_id, registered: true, confidence_baseline: confidence_baseline ?? 0.92, liveness_score: liveness_score ?? 0.95, last_verified: new Date().toISOString(), sample_count: sample_count ?? 1 }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, ...patch } = req.body;
      const { data, error } = await supabase.from('face_profiles').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('face error:', err);
    res.status(500).json({ error: err.message });
  }
}
