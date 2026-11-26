import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  CalendarDays,
  Database,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/database';
import { useToast } from '../ui/ToastContext';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Explore Events' },
  { to: '/categories', label: 'Categories' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const {
    profile,
    isConfigured,
    offlinePreview,
    enableOfflinePreview,
    disableOfflinePreview,
    switchPreviewRole,
    signOut,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast({ title: 'Signed out', variant: 'info' });
      navigate('/');
      setMobileOpen(false);
    } catch (err) {
      showToast({
        title: 'Sign out failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const handleRoleSwitch = (role: UserRole) => {
    switchPreviewRole(role);
    showToast({
      title: `Preview persona: ${role.replace('_', ' ')}`,
      description: 'Switched local preview role (offline browser memory).',
      variant: 'info',
    });
    if (role === 'admin') navigate('/admin');
    else if (role === 'club_member') navigate('/club');
    else navigate('/events');
  };

  return (
    <>
      {!isConfigured && !offlinePreview && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 sm:text-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Supabase Not Configured:</strong> Database & auth require{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  .env
                </code>{' '}
                credentials.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/setup"
                className="rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                Setup Guide
              </Link>
              <button
                type="button"
                onClick={() => {
                  enableOfflinePreview('student');
                  showToast({
                    title: 'Offline Preview Mode Active',
                    description: 'Exploring UI with fictional sample data in browser memory.',
                    variant: 'info',
                  });
                }}
                className="rounded-lg bg-[#17365D] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#10243E]"
              >
                Preview UI (Sample Data)
              </button>
            </div>
          </div>
        </div>
      )}

      {offlinePreview && (
        <div className="border-b border-[#17365D] bg-[#10243E] px-4 py-2 text-xs text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#F2A541]" />
              <span>
                <strong>OFFLINE PREVIEW MODE:</strong> Sample data stored in browser memory only (not connected to Supabase).
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-300">Switch Role:</span>
              {(['student', 'club_member', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    profile?.role === role
                      ? 'bg-[#F2A541] text-[#10243E]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {role.replace('_', ' ')}
                </button>
              ))}
              <Link
                to="/setup"
                className="rounded-md border border-white/25 px-2 py-1 text-xs text-slate-200 hover:bg-white/10"
              >
                Setup DB
              </Link>
              <button
                type="button"
                onClick={disableOfflinePreview}
                className="rounded-md bg-red-600/80 px-2 py-1 text-xs font-medium text-white hover:bg-red-600"
              >
                Exit Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#17365D] text-white shadow-sm">
              <CalendarDays className="h-5 w-5 text-[#F2A541]" />
            </div>
            <div className="leading-tight">
              <span className="font-display block text-lg font-bold tracking-tight text-[#17365D]">
                Campus Connect
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Every Campus Event. One Place.
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#17365D]/8 text-[#17365D] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#17365D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {profile ? (
              <>
                {profile.role === 'student' && (
                  <>
                    <Link
                      to="/saved"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <Bookmark className="h-4 w-4 text-[#2F6690]" />
                      Saved
                    </Link>
                    <Link
                      to="/student"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#17365D] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#10243E]"
                    >
                      <UserCheck className="h-4 w-4 text-[#F2A541]" />
                      Student Hub
                    </Link>
                  </>
                )}

                {profile.role === 'club_member' && (
                  <Link
                    to="/club"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#17365D] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#10243E]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#F2A541]" />
                    Club Dashboard
                  </Link>
                )}

                {profile.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#17365D] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#10243E]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#F2A541]" />
                    Admin Panel
                  </Link>
                )}

                <div className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                  <div className="text-right leading-tight">
                    <p className="max-w-[140px] truncate text-xs font-semibold text-[#10243E]">
                      {profile.full_name}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2F6690]">
                      {profile.role.replace('_', ' ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Log out"
                    aria-label="Log out"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-red-600"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-[#17365D] transition hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-[#17365D] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#10243E]"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#17365D]/10 font-semibold text-[#17365D]'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 border-t border-slate-100 pt-4">
              {profile ? (
                <div className="space-y-2">
                  <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <p className="text-sm font-semibold text-[#10243E]">{profile.full_name}</p>
                    <p className="text-xs font-medium uppercase tracking-wide text-[#2F6690]">
                      {profile.role.replace('_', ' ')}
                    </p>
                  </div>
                  {profile.role === 'student' && (
                    <>
                      <Link
                        to="/saved"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-xl border border-slate-200 px-3.5 py-2.5 text-center text-sm font-semibold text-[#17365D]"
                      >
                        My Saved Events
                      </Link>
                      <Link
                        to="/student"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-xl bg-[#17365D] px-3.5 py-2.5 text-center text-sm font-semibold text-white"
                      >
                        Student Hub
                      </Link>
                    </>
                  )}
                  {profile.role === 'club_member' && (
                    <Link
                      to="/club"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-xl bg-[#17365D] px-3.5 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Club Dashboard
                    </Link>
                  )}
                  {profile.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-xl bg-[#17365D] px-3.5 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full rounded-xl border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-[#17365D]"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#17365D] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
