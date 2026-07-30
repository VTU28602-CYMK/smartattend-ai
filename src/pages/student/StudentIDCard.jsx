import { useEffect, useState } from 'react';
import { IdCard, QrCode, Nfc, ScanFace, ShieldCheck, MapPin } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import QRCode from 'qrcode';
import { ROLE_LABELS } from '../../lib/utils';

export default function StudentIDCard() {
  const { profile } = useAuth();
  const [qr, setQr] = useState(null);
  const [nfc, setNfc] = useState(null);
  const [face, setFace] = useState(null);
  const [img, setImg] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const [q, n, f] = await Promise.all([apiGet(`/api/qr-identities?user_id=${profile?.id}`), apiGet(`/api/nfc-cards?user_id=${profile?.id}`), apiGet(`/api/face-profiles?user_id=${profile?.id}`)]);
        setQr(q[0] || null); setNfc(n[0] || null); setFace(f[0] || null);
        if (q[0]?.qr_token) QRCode.toDataURL(q[0].qr_token, { width: 120, margin: 1 }).then(setImg).catch(()=>{});
      } catch {} finally { setLoading(false); }
    })();
  }, [profile?.id]);
  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  return (
    <div>
      <PageHeader title="Digital ID Card" subtitle="Your encrypted identity card for verification." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative flex items-start justify-between">
            <div><p className="text-xs font-medium uppercase tracking-wider text-white/70">SmartAttend AI</p><p className="mt-4 text-lg font-bold">{profile?.name}</p><p className="text-sm text-white/80">{profile?.email}</p></div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur"><IdCard size={24} /></div>
          </div>
          <div className="relative mt-8 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-[10px] uppercase text-white/60">Role</p><p className="font-semibold">{ROLE_LABELS[profile?.role]}</p></div>
            <div><p className="text-[10px] uppercase text-white/60">ID</p><p className="font-mono font-semibold">SA-{(profile?.id || 0).toString().padStart(5, '0')}</p></div>
            <div><p className="text-[10px] uppercase text-white/60">Organization</p><p className="font-semibold">#{profile?.institution_id || 1}</p></div>
            <div><p className="text-[10px] uppercase text-white/60">Status</p><p className="font-semibold">{profile?.status}</p></div>
          </div>
          {img && <div className="relative mt-6 flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur"><img src={img} alt="QR" width={64} height={64} className="rounded-lg bg-white p-1" /><div><p className="text-xs font-medium">Encrypted QR</p><p className="text-[10px] text-white/70">Rotates every 30s · anti-screenshot</p></div></div>}
        </div>
        <div className="space-y-4">
          <Card className="p-5"><h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Identity Factors</h3><div className="space-y-3">
            <Factor icon={QrCode} label="Dynamic QR" status={qr ? 'active' : 'expired'} detail={qr ? qr.qr_token.slice(0, 16) + '…' : 'Not issued'} />
            <Factor icon={Nfc} label="NFC Smart Card" status={nfc?.status || 'expired'} detail={nfc ? nfc.card_uid : 'Not issued'} />
            <Factor icon={ScanFace} label="Face Profile" status={face?.registered ? 'active' : 'expired'} detail={face?.registered ? `Baseline ${(face.confidence_baseline * 100).toFixed(0)}%` : 'Not registered'} />
          </div></Card>
          <Card className="p-5"><div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><ShieldCheck size={18} /> All factors are HMAC-signed and verified on every attendance.</div></Card>
        </div>
      </div>
    </div>
  );
}

function Factor({ icon: Icon, label, status, detail }) {
  return (<div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800"><Icon size={18} /></div><div className="flex-1"><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p><p className="font-mono text-[11px] text-slate-400">{detail}</p></div><Badge status={status} dot>{status}</Badge></div>);
}
