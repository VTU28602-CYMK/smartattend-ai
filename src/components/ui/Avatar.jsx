import { avatarColor, initials } from '../../lib/utils';

const TONES = {
  indigo: 'bg-indigo-500', violet: 'bg-violet-500', cyan: 'bg-cyan-500', emerald: 'bg-emerald-500',
  amber: 'bg-amber-500', rose: 'bg-rose-500', sky: 'bg-sky-500', fuchsia: 'bg-fuchsia-500',
};

export default function Avatar({ name, size = 36, src }) {
  if (src) return <img src={src} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover" />;
  return (
    <div style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${TONES[avatarColor(name)]}`}
    >{initials(name)}</div>
  );
}
