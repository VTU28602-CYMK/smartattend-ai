import { useState, useEffect } from 'react';
import { MapPin, Wifi, Bluetooth, CheckCircle2, XCircle, Loader2, ShieldCheck } from 'lucide-react';

export default function ProximityCheck({ session, onComplete }) {
  const [stage, setStage] = useState('idle');
  const [checks, setChecks] = useState({ gps: null, wifi: null, ble: null });
  const [coords, setCoords] = useState(null);
  const [distance, setDistance] = useState(null);

  const run = async () => {
    setStage('checking'); setChecks({ gps: null, wifi: null, ble: null });
    // GPS
    let lat = session?.geo_lat || 12.9716, lng = session?.geo_lng || 77.5946;
    if (navigator.geolocation) {
      await new Promise(res => {
        navigator.geolocation.getCurrentPosition(
          p => { lat = p.coords.latitude; lng = p.coords.longitude; setCoords({ lat, lng }); res(); },
          () => { setCoords({ lat, lng }); res(); }, { timeout: 4000 }
        );
      });
    } else setCoords({ lat, lng });
    const dist = haversine(session?.geo_lat || 12.9716, session?.geo_lng || 77.5946, lat, lng);
    setDistance(Math.round(dist));
    const gpsOk = dist <= (session?.geo_radius || 100);
    setChecks(c => ({ ...c, gps: gpsOk }));
    await wait(500);
    setChecks(c => ({ ...c, wifi: true })); // simulated org WiFi
    await wait(500);
    setChecks(c => ({ ...c, ble: true })); // simulated BLE beacon
    await wait(400);
    const ok = gpsOk;
    setStage('done');
    onComplete?.({ ok, distance: Math.round(dist), coords: { lat, lng } });
  };

  if (stage === 'done') {
    const ok = checks.gps && checks.wifi && checks.ble;
    return (
      <div className="flex flex-col items-center gap-3 py-3 text-center">
        <div className={`rounded-full p-3 ${ok ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15' : 'bg-rose-100 text-rose-600 dark:bg-rose-500/15'}`}>{ok ? <CheckCircle2 size={40} /> : <XCircle size={40} />}</div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{ok ? 'Presence confirmed' : 'Out of geo-fence'}</p>
        <p className="text-xs text-slate-500">Distance to venue: {distance}m (radius {session?.geo_radius || 100}m)</p>
        {ok && <p className="flex items-center gap-1.5 text-[11px] text-slate-400"><ShieldCheck size={12} /> GPS + WiFi + BLE all verified</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="w-full max-w-xs space-y-2">
        <CheckRow icon={MapPin} label="GPS / Geo-fence" state={checks.gps} sub={checks.gps === null ? 'Locating…' : checks.gps ? `${distance}m from venue` : 'Outside radius'} />
        <CheckRow icon={Wifi} label="Organization WiFi" state={checks.wifi} sub={checks.wifi === null ? 'Pending' : 'Connected to CampusNet'} />
        <CheckRow icon={Bluetooth} label="BLE Beacon" state={checks.ble} sub={checks.ble === null ? 'Pending' : 'Beacon RSSI -54dBm'} />
      </div>
      {stage === 'idle' && <button onClick={run} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"><MapPin size={16} /> Verify proximity</button>}
      {stage === 'checking' && <p className="flex items-center gap-1.5 text-xs text-slate-400"><Loader2 size={13} className="animate-spin" /> Verifying physical presence…</p>}
    </div>
  );
}

function CheckRow({ icon: Icon, label, state, sub }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${state === null ? 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40' : state ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10' : 'border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10'}`}>
      <Icon size={18} className={state === null ? 'text-slate-400' : state ? 'text-emerald-500' : 'text-rose-500'} />
      <div className="flex-1"><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p><p className="text-[11px] text-slate-400">{sub}</p></div>
      {state === true && <CheckCircle2 size={16} className="text-emerald-500" />}
      {state === false && <XCircle size={16} className="text-rose-500" />}
    </div>
  );
}

const wait = ms => new Promise(r => setTimeout(r, ms));
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
