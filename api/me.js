import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return res.status(401).json({ error: 'Invalid token' });

    const email = authData.user.email;
    const { data: profile, error } = await supabase
      .from('users').select('*').eq('email', email).single();

    if (error || !profile) {
      // Fallback demo profile so the app still works for brand-new accounts
      return res.status(200).json({
        id: 0, email, name: email.split('@')[0], role: 'student',
        institution_id: 1, department_id: 1, status: 'active', avatar_url: '',
        _auth: { id: authData.user.id, email }
      });
    }
    return res.status(200).json({ ...profile, _auth: { id: authData.user.id, email } });
  } catch (err) {
    console.error('me error:', err);
    res.status(500).json({ error: err.message });
  }
}
