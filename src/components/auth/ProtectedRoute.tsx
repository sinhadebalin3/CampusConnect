import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/database';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#17365D]" />
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(profile.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-5 text-2xl font-bold text-[#10243E]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your current account role (
          <span className="font-semibold capitalize">{profile.role.replace('_', ' ')}</span>) does
          not have permission to open this dashboard. Access is enforced both in routing and via
          PostgreSQL Row Level Security.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/events"
            className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
          >
            Explore Campus Events
          </Link>
          <Link
            to="/"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
