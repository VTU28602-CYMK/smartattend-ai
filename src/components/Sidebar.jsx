import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, ShieldCheck, QrCode, CreditCard, BarChart3,
  ScrollText, Sparkles, CalendarClock, Radio, FileCheck, FileBarChart, IdCard,
  ScanLine, History, CalendarOff, Bell, ScanFace, Crown, Boxes, CreditCard as CardIcon, Activity, X,
  GraduationCap, User
} from 'lucide-react';
import { cn, ROLE_LABELS } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

const NAV = {
  admin: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/policies', label: 'Attendance Policies', icon: ShieldCheck },
    { to: '/admin/qr', label: 'QR Identities', icon: QrCode },
    { to: '/admin/nfc', label: 'NFC Cards', icon: CreditCard },
    { to: '/admin/analytics', label: 'AI Analytics', icon: BarChart3 },
    { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  ],
  faculty: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/faculty/sessions', label: 'Sessions', icon: CalendarClock },
    { to: '/faculty/live', label: 'Live Monitor', icon: Radio },
    { to: '/faculty/exceptions', label: 'Exceptions', icon: FileCheck },
    { to: '/faculty/reports', label: 'Reports', icon: FileBarChart },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  ],
  student: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/id-card', label: 'Digital ID Card', icon: IdCard },
    { to: '/student/my-qr', label: 'My QR Code', icon: QrCode },
    { to: '/student/verify', label: 'Verify Attendance', icon: ScanLine },
    { to: '/student/history', label: 'Attendance History', icon: History },
    { to: '/student/leave', label: 'Leave Requests', icon: CalendarOff },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/face', label: 'Face ID', icon: ScanFace },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  ],
  superadmin: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/super/organizations', label: 'Organizations', icon: Boxes },
    { to: '/super/subscriptions', label: 'Subscriptions', icon: CardIcon },
    { to: '/super/system', label: 'System Monitor', icon: Activity },
    { to: '/admin/analytics', label: 'AI Analytics', icon: BarChart3 },
    { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { profile } = useAuth();
  const role = profile?.role || 'student';
  const items = NAV[role] || NAV.student;
  const roleIcon = { admin: ShieldCheck, faculty: GraduationCap, student: User, superadmin: Crown }[role];
  const RoleIcon = roleIcon || User;

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-950 lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/30">
            <ScanFace size={20} className="text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900 dark:text-white">SmartAttend<span className="text-indigo-500"> AI</span></p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Secure Verification</p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 lg:hidden"><X size={20} /></button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={onClose}
              className={({ isActive }) => cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              )}>
              <item.icon size={18} className="shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600 dark:from-slate-700 dark:to-slate-800 dark:text-slate-300"><RoleIcon size={16} /></div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{ROLE_LABELS[role]}</p>
              <p className="text-[10px] text-slate-400">{profile?.name || 'User'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
