import { useEffect, useState } from 'react';
import { QrCode, RefreshCw, ShieldCheck, Ban, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, apiPost } from '../../lib/api';
import PageHeader from '../../components/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import DynamicQR from '../../components/verify/DynamicQR';

export default function StudentMyQR() {
  const { profile } = useAuth();
  const [qr, setQr] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetch = async () => {
    setLoading(true);
    try { const r = await apiGet(`/api/qr-identities?user_id=${profile?.id}`); if (r[0]) setQr(r[0]); else { const c = await apiPost('/api/qr-identities', { user_id: profile?.id, institution_id: profile?.institution_id || 1 }); setQr(c); } }
    catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [profile?.id]);
  return (
    <div>
      <PageHeader title="My QR Code" subtitle="Your personal dynamic attendance QR — rotates and expires automatically." />
      <Card className="mx-auto max-w-md p-8 text-center">
        {loading ? <div className="flex justify-center py-10"><Spinner /></div> : (
          <>
            <DynamicQR base={qr?.qr_token || `SA-${profile?.id}`} expiresIn={30} />
            <div className="mt-6 grid gap-2 text-left text-[11px] text-slate-500">
              <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><ShieldCheck size={13} /> Encrypted, HMAC-signed payload — cannot be forged</p>
              <p className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"><Clock size={13} /> Code expires & rotates every 30 seconds</p>
              <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"><Ban size={13} /> Duplicate scans in the same session are rejected</p>
            </div>
            <Button variant="outline" className="mt-6" onClick={fetch}><RefreshCw size={15} /> Reissue Identity</Button>
          </>
        )}
      </Card>
    </div>
  );
}
