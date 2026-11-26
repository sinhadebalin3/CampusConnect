import { Link } from 'react-router-dom';
import { CheckCircle2, Layers, ShieldCheck, Users } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-[#10243E] to-[#17365D] p-8 text-white sm:p-12">
        <span className="rounded-full bg-[#F2A541] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#10243E]">
          INT335 – Design Thinking · P17
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold sm:text-4xl">
          Solving &ldquo;Too Many Posters, Too Little Signal&rdquo;
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200">
          On large university campuses like Lovely Professional University, students receive dozens
          of disconnected event posters across WhatsApp groups, social feeds, and notice boards.
          Important deadlines, venue updates, and schedule changes get buried. Campus Connect
          unifies every verified campus activity into one structured, searchable platform.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <Users className="h-7 w-7 text-[#2F6690]" />
          <h2 className="font-display mt-4 text-lg font-bold text-[#10243E]">
            1. Students
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Discover approved events with multi-criteria filters (category, date range, club, status),
            view complete schedules & registration links, read urgent notices, and bookmark favorites.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <Layers className="h-7 w-7 text-[#F2A541]" />
          <h2 className="font-display mt-4 text-lg font-bold text-[#10243E]">
            2. Club Coordinators
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Save drafts, upload validated posters to Supabase Storage, submit events for approval,
            duplicate past events, and post event announcements scoped strictly to their own club.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <ShieldCheck className="h-7 w-7 text-emerald-600" />
          <h2 className="font-display mt-4 text-lg font-bold text-[#10243E]">
            3. Administrators
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Review and approve or reject submissions with transparent feedback, manage clubs,
            categories, student accounts, announcements, and reported listings under strict RLS.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <h2 className="font-display text-xl font-bold text-[#10243E]">
          Design & Engineering Highlights
        </h2>
        <ul className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          {[
            'PostgreSQL Row Level Security (RLS) across all 8 relational tables',
            'Role escalation protection via database triggers',
            'Validated poster image uploads (JPG/PNG/WebP, 5 MB cap)',
            'Server-backed multi-filter discovery & sorting',
            'Approval workflow before public visibility',
            'Responsive mobile-first layout with WCAG-aware contrast',
          ].map((point) => (
            <li key={point} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/events"
            className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
          >
            Explore Events
          </Link>
          <Link
            to="/setup"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-[#17365D] hover:bg-slate-50"
          >
            Supabase Architecture & Setup
          </Link>
        </div>
      </div>
    </div>
  );
}
