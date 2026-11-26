import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Bookmark, Calendar, Compass, GraduationCap } from 'lucide-react';
import { EventCard } from '../../components/events/EventCard';
import { useAuth } from '../../context/AuthContext';
import { campusService } from '../../services/campusService';
import type { Announcement, Bookmark as BookmarkType, CampusEvent } from '../../types/database';
import { PRIORITY_META, formatRelativeDateTime } from '../../utils/formatters';

export function StudentDashboardPage() {
  const { profile } = useAuth();
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [upcoming, setUpcoming] = useState<CampusEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const [bms, evs, anns] = await Promise.all([
          campusService.getStudentBookmarks(profile.id),
          campusService.getPublishedEvents({ lifecycleStatus: 'upcoming', sortBy: 'nearest' }),
          campusService.getPublishedAnnouncements(),
        ]);
        if (!active) return;
        setBookmarks(bms);
        setUpcoming(evs);
        setAnnouncements(anns);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  const savedIds = new Set(bookmarks.map((b) => b.event_id));

  const handleToggle = async (eventId: string) => {
    if (!profile) return;
    const next = await campusService.toggleBookmark(profile.id, eventId, savedIds.has(eventId));
    if (next) {
      const refreshed = await campusService.getStudentBookmarks(profile.id);
      setBookmarks(refreshed);
    } else {
      setBookmarks((prev) => prev.filter((b) => b.event_id !== eventId));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#17365D] to-[#2F6690] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <GraduationCap className="h-7 w-7 text-[#F2A541]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Student Hub · Read-Only Discovery Access
              </p>
              <h1 className="font-display text-2xl font-bold sm:text-3xl">
                Welcome, {profile?.full_name}
              </h1>
              <p className="text-xs text-slate-200">
                {profile?.department || 'University Student'}
                {profile?.student_id ? ` · ID: ${profile.student_id}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2A541] px-4 py-2.5 text-sm font-bold text-[#10243E] hover:bg-[#DC8B22] hover:text-white"
            >
              <Compass className="h-4 w-4" /> Explore Events
            </Link>
            <Link
              to="/saved"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <Bookmark className="h-4 w-4" /> Saved ({bookmarks.length})
            </Link>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Saved Events
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#17365D]">
            {loading ? '—' : bookmarks.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Upcoming Campus Events
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#2F6690]">
            {loading ? '—' : upcoming.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Active Announcements
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#F2A541]">
            {loading ? '—' : announcements.length}
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#10243E]">
              <Calendar className="h-5 w-5 text-[#2F6690]" />
              Recommended Upcoming Events
            </h2>
            <Link to="/events" className="text-sm font-semibold text-[#2F6690] hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {upcoming.slice(0, 4).map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isBookmarked={savedIds.has(ev.id)}
                onToggleBookmark={handleToggle}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#10243E]">
              <Bell className="h-5 w-5 text-[#F2A541]" />
              Campus Notices
            </h2>
            <Link
              to="/announcements"
              className="text-sm font-semibold text-[#2F6690] hover:underline"
            >
              All notices →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {announcements.slice(0, 5).map((ann) => {
              const meta = PRIORITY_META[ann.priority];
              return (
                <div key={ann.id} className={`rounded-2xl border p-4 ${meta.cardClass}`}>
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatRelativeDateTime(ann.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#10243E]">{ann.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ann.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
