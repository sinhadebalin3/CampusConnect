import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, Building2, Calendar, Megaphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { campusService } from '../services/campusService';
import type { Announcement, AnnouncementPriority } from '../types/database';
import { PRIORITY_META, formatEventDate, formatRelativeDateTime } from '../utils/formatters';

export function AnnouncementsPage() {
  const { isConfigured, offlinePreview } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<'all' | AnnouncementPriority>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canConnect = isConfigured || offlinePreview;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!canConnect) {
        setLoading(false);
        return;
      }
      try {
        const data = await campusService.getPublishedAnnouncements();
        if (active) setAnnouncements(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load announcements.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [canConnect]);

  const urgent = announcements.filter((a) => a.priority === 'urgent');
  const filtered = announcements.filter(
    (a) => priorityFilter === 'all' || a.priority === priorityFilter
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
            Real-Time Campus Signal
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#10243E]">
            Campus Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Venue updates, schedule shifts, registration extensions, and official notices.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'urgent', 'important', 'normal'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setPriorityFilter(level)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                priorityFilter === level
                  ? 'bg-[#17365D] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {!canConnect ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-950">
          Configure Supabase or enable Offline Preview Mode in the top bar to view announcements.
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {priorityFilter === 'all' && urgent.length > 0 && (
            <div className="rounded-2xl border border-red-300 bg-red-50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-red-800">
                <AlertTriangle className="h-4 w-4" />
                Urgent Event Updates ({urgent.length})
              </div>
              <div className="mt-3 space-y-3">
                {urgent.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-xl border border-red-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                        Urgent · {ann.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatRelativeDateTime(ann.created_at)}
                      </span>
                    </div>
                    <h2 className="font-display mt-2 text-lg font-bold text-[#10243E]">
                      {ann.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-700">{ann.description}</p>
                    {ann.event && (
                      <Link
                        to={`/events/${ann.event.id}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2F6690] hover:underline"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        View Event: {ann.event.title} ({formatEventDate(ann.event.event_date)})
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-600">
              <Megaphone className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 font-semibold text-[#10243E]">No announcements match this filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((ann) => {
                const meta = PRIORITY_META[ann.priority];
                return (
                  <article
                    key={ann.id}
                    className={`rounded-2xl border p-6 shadow-xs ${meta.cardClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {ann.category}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        Published {formatRelativeDateTime(ann.created_at)}
                      </span>
                    </div>

                    <h2 className="font-display mt-3 text-xl font-bold text-[#10243E]">
                      {ann.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {ann.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      {ann.club ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#17365D]">
                          <Building2 className="h-3.5 w-3.5 text-[#2F6690]" />
                          {ann.club.club_name}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#17365D]">
                          <Bell className="h-3.5 w-3.5 text-[#F2A541]" />
                          Campus Administration
                        </span>
                      )}

                      {ann.event && (
                        <Link
                          to={`/events/${ann.event.id}`}
                          className="font-semibold text-[#2F6690] hover:underline"
                        >
                          Related Event: {ann.event.title} →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
