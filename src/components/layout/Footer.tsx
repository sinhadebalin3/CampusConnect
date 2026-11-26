import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#10243E] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <CalendarDays className="h-5 w-5 text-[#F2A541]" />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-white">Campus Connect</p>
                <p className="text-xs text-slate-400">Every Campus Event. One Place.</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              Built for INT335 Design Thinking (P17 — Too Many Posters, Too Little Signal) at
              Lovely Professional University. Replacing scattered chat posters with one verified,
              searchable university event hub.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/events" className="hover:text-[#F2A541]">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#F2A541]">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/announcements" className="hover:text-[#F2A541]">
                  Announcements
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F2A541]">
                  About Project (P17)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Access & Setup
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-[#F2A541]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#F2A541]">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/setup" className="hover:text-[#F2A541]">
                  Supabase Setup Guide
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Campus Connect · INT335 Academic Project</p>
          <p>Powered by React, Tailwind CSS & Supabase PostgreSQL + RLS</p>
        </div>
      </div>
    </footer>
  );
}
