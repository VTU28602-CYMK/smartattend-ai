import supabase from './db-client.js';

// Unified attendance verification endpoint that handles all 4 methods
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const b = req.body || {};
    const { session_id, user_id, method, confidence_score, location, device_info, session_token, geo } = b;

    // 1. Session must be active
    const { data: session } = await supabase.from('sessions').select('*').eq('id', session_id).single();
    if (!session) return res.status(404).json({ error: 'Session not found', code: 'NO_SESSION' });
    if (session.status !== 'active') return res.status(400).json({ error: 'Session is not active', code: 'SESSION_INACTIVE' });

    // 2. Method must be allowed by session policy
    const allowed = (session.verification_methods || '').split(',').map(m => m.trim());
    if (!allowed.includes(method)) return res.status(403).json({ error: `Method ${method} not allowed for this session`, code: 'METHOD_NOT_ALLOWED' });

    // 3. Reject duplicate scans
    const { data: existing } = await supabase.from('attendance_records').select('id').eq('session_id', session_id).eq('user_id', user_id).limit(1);
    if (existing && existing.length) return res.status(409).json({ error: 'Duplicate scan rejected', code: 'DUPLICATE' });

    // 4. Proximity / geo-fence check
    let proximityOk = true;
    if (method === 'proximity' && session.geo_lat && session.geo_lng) {
      const dist = haversine(session.geo_lat, session.geo_lng, geo?.lat || 0, geo?.lng || 0);
      if (dist > (session.geo_radius || 100)) {
        proximityOk = false;
        await supabase.from('proxy_attempts').insert({ user_id, session_id, reason: `Out of geo-fence (${Math.round(dist)}m > ${session.geo_radius}m)`, device_info: device_info || '', location: location || '', blocked: true });
        return res.status(403).json({ error: `Out of geo-fence (${Math.round(dist)}m away)`, code: 'GEOFENCE' });
      }
    }

    // 5. Confidence / spoof detection
    const conf = confidence_score != null ? confidence_score : 1;
    const flagged = conf < 0.8 || b.flagged === true;

    const rec = {
      session_id, user_id, method, status: flagged ? 'flagged' : 'present',
      timestamp: new Date().toISOString(), location: location || '',
      device_info: device_info || '', session_token: session_token || session.session_token || '',
      confidence_score: conf, flagged
    };
    const { data, error } = await supabase.from('attendance_records').insert(rec).select().single();
    if (error) throw error;

    await supabase.from('audit_logs').insert({ user_id, action: 'verify_attendance', entity: 'attendance_records', entity_id: data.id, details: `Verified via ${method}${flagged ? ' (FLAGGED)' : ''}`, device: device_info || 'web' });

    if (flagged) {
      await supabase.from('proxy_attempts').insert({ user_id, session_id, reason: `Low confidence ${conf.toFixed(2)} via ${method}`, device_info: device_info || '', location: location || '', blocked: false });
    }
    return res.status(201).json({ ok: true, record: data, flagged });
  } catch (err) {
    console.error('verify error:', err);
    res.status(500).json({ error: err.message });
  }
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
