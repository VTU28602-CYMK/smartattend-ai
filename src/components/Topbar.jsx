import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Sun, Moon, LogOut, User as UserIcon, Settings, ShieldCheck } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_LABELS, timeAgo } from '../lib/utils';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import { apiGet, apiPut } from '../lib/api';

export default function Topbar({ onMenu }) {
  const { theme, toggle } = useTheme();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const loadNotifs = async () => {
    if (!profile?.id) return;
    try { setNotifs(await apiGet(`/api/notifications?user_id=${profile.id}`)); } catch {}
  };
  useEffect(() => { loadNotifs(); }, [profile?.id]);
  useEffect(() => {
    const h = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const unread = notifs.filter(n => !n.read).length;
  const markAll = async () => {
    for (const n of notifs.filter(n => !n.read)) { try { await apiPut('/api/notifications', { id: n.id, read: true }); } catch {} }
    loadNotifs();
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 lg:px-6">
      <button onClick={onMenu} className="text-slate-500 lg:hidden"><Menu size={22} /></button>
      <div className="hidden items-center gap-2 sm:flex">
        <ShieldCheck size={16} className="text-emerald-500" />
        <span className="text-xs font-medium text-slate-500">Encrypted session · JWT verified</span>
      </div>
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input placeholder="Search…" className="w-48 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 lg:w-64" />
        </div>
        <button onClick={toggle} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="relative" ref={notifRef}>
          <button onClick={() => { setNotifOpen(o => !o); if (!notifOpen && unread) markAll(); }} className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Bell size={18} />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{unread}</span>}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-800">Notifications</div>
              <div className="max-h-80 overflow-y-auto">
                {notifs.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-400">No notifications</p>}
                {notifs.slice(0, 8).map(n => (
                  <div key={n.id} className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.message}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{timeAgo(n.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="relative" ref={menuRef}>
          <button onClick={() => setMenuOpen(o => !o)} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Avatar name={profile?.name} size={32} src={profile?.avatar_url} />
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{profile?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400">{ROLE_LABELS[profile?.role]}</p>
            </div>
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{profile?.name}</p>
                <p className="text-xs text-slate-400">{profile?.email}</p>
                <div className="mt-2"><Badge status={profile?.status} dot>{ROLE_LABELS[profile?.role]}</Badge></div>
              </div>
              <button onClick={() => navigate('/profile')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><UserIcon size={16} /> Profile</button>
              <button onClick={() => navigate('/profile')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><Settings size={16} /> Settings</button>
              <button onClick={signOut} className="flex w-full items-center gap-2 border-t border-slate-200 px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 dark:border-slate-800 dark:hover:bg-rose-500/10"><LogOut size={16} /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
