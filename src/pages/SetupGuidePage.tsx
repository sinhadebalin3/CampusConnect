import { CheckCircle2, Database, KeyRound, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabaseConfigDiagnostics } from '../lib/supabase';

export function SetupGuidePage() {
  const { isConfigured, offlinePreview, enableOfflinePreview } = useAuth();

  const checks = [
    {
      label: 'VITE_SUPABASE_URL present',
      ok: supabaseConfigDiagnostics.hasUrl,
    },
    {
      label: 'VITE_SUPABASE_URL valid HTTP/HTTPS URL',
      ok: supabaseConfigDiagnostics.isValidUrl,
    },
    {
      label: 'VITE_SUPABASE_ANON_KEY present',
      ok: supabaseConfigDiagnostics.hasAnonKey,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#17365D]/10 px-3 py-1 text-xs font-semibold text-[#17365D]">
              <Database className="h-3.5 w-3.5" />
              Supabase Configuration & Deployment Guide
            </span>
            <h1 className="font-display mt-3 text-2xl font-bold text-[#10243E] sm:text-3xl">
              Connect Campus Connect to Supabase
            </h1>
          </div>
          <div
            className={`rounded-xl border px-4 py-2 text-sm font-semibold ${
              isConfigured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {isConfigured ? 'Connected to Supabase' : 'Not Configured (.env missing)'}
          </div>
        </div>

        {/* Environment diagnostics */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {checks.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs font-medium text-slate-700"
            >
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-red-500" />
              )}
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Steps */}
        <div className="mt-8 space-y-6 text-sm text-slate-700">
          <section className="rounded-xl border border-slate-200 p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-[#10243E]">
              <KeyRound className="h-4 w-4 text-[#2F6690]" />
              Step 1: Add Environment Variables
            </h2>
            <p className="mt-2">
              Copy <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">.env.example</code> to{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">.env</code> in the project root and paste your Project URL and Anon Key from{' '}
              <strong>Supabase Dashboard → Project Settings → API</strong>:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#10243E] p-4 font-mono text-xs text-slate-100">
{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}
            </pre>
            <p className="mt-2 text-xs text-red-700">
              Security reminder: Never put your <code className="font-mono">service_role</code> key in any frontend file or <code className="font-mono">VITE_*</code> variable.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-[#10243E]">
              <Database className="h-4 w-4 text-[#2F6690]" />
              Step 2: Run Database Migrations & Storage SQL
            </h2>
            <p className="mt-2">
              Open <strong>Supabase Dashboard → SQL Editor</strong> and execute the files in{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">supabase/</code> in order:
            </p>
            <ol className="mt-3 list-inside list-decimal space-y-1.5 text-sm">
              <li><code className="font-mono text-xs">supabase/01_schema.sql</code> — Tables, constraints, indexes, and triggers</li>
              <li><code className="font-mono text-xs">supabase/02_rls.sql</code> — Row Level Security policies for Student, Club Member, and Admin</li>
              <li><code className="font-mono text-xs">supabase/03_storage.sql</code> — Public <code className="font-mono text-xs">event-posters</code> bucket & upload policies</li>
              <li><code className="font-mono text-xs">supabase/04_seed_dev.sql</code> — Optional fictional sample categories, clubs, events, and notices</li>
            </ol>
          </section>

          <section className="rounded-xl border border-slate-200 p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-[#10243E]">
              <ShieldCheck className="h-4 w-4 text-[#2F6690]" />
              Step 3: Create the First Admin & Club Members Securely
            </h2>
            <p className="mt-2">
              Register normal accounts via <code className="font-mono text-xs">/register</code> (or Supabase Auth → Users). Public signups always receive the <code className="font-mono text-xs">student</code> role. Then run <code className="font-mono text-xs">supabase/05_assign_roles_template.sql</code> in the SQL Editor to promote your admin email and link club coordinators to their clubs.
            </p>
          </section>

          {!isConfigured && !offlinePreview && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5">
              <h3 className="font-display text-base font-bold text-[#10243E]">
                Want to inspect the UI before configuring Supabase?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                You can launch Offline Preview Mode to explore all pages, filters, and role dashboards using browser-memory sample data.
              </p>
              <button
                type="button"
                onClick={() => enableOfflinePreview('student')}
                className="mt-3 rounded-xl bg-[#17365D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#10243E]"
              >
                Enable Offline Preview Mode
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
