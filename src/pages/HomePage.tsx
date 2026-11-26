import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  Compass,
  Megaphone,
  Search,
  Sparkles,
} from 'lucide-react';
import { EventCard } from '../components/events/EventCard';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { campusService } from '../services/campusService';
import type { Announcement, CampusEvent, Category, Club } from '../types/database';
import { PRIORITY_META, formatRelativeDateTime } from '../utils/formatters';
import { getDateRangeForPreset } from '../utils/validation';

export function HomePage() {
  const { profile, isConfigured, offlinePreview, enableOfflinePreview } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canConnect = isConfigured || offlinePreview;

  useEffect(() => {
    let active = true;
    async function loadHome() {
      if (!canConnect) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [evData, catData, annData, clubData] = await Promise.all([
          campusService.getPublishedEvents({ sortBy: 'nearest' }),
          campusService.getCategoriesWithCounts(),
          campusService.getPublishedAnnouncements(),
          campusService.getClubs(),
        ]);
        if (!active) return;
        setEvents(evData);
        setCategories(catData);
        setAnnouncements(annData);
        setClubs(clubData);

        if (profile?.role === 'student') {
          const bms = await campusService.getStudentBookmarks(profile.id);
          if (active) {
            setBookmarkedIds(new Set(bms.map((b) => b.event_id)));
          }
        } else {
          setBookmarkedIds(new Set());
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load campus feed.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadHome();
    return () => {
      active = false;
    };
  }, [canConnect, profile]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/events?q=${encodeURIComponent(q)}` : '/events');
  };

  const handleToggleBookmark = async (eventId: string) => {
    if (!profile) {
      showToast({
        title: 'Sign in required',
        description: 'Log in as a student to bookmark campus events.',
        variant: 'info',
      });
      navigate('/login');
      return;
    }
    if (profile.role !== 'student') {
      showToast({
        title: 'Student feature',
        description: 'Bookmarks are saved for student accounts.',
        variant: 'info',
      });
      return;
    }
    const isSaved = bookmarkedIds.has(eventId);
    try {
      const next = await campusService.toggleBookmark(profile.id, eventId, isSaved);
      setBookmarkedIds((prev) => {
        const copy = new Set(prev);
        if (next) copy.add(eventId);
        else copy.delete(eventId);
        return copy;
      });
      showToast({
        title: next ? 'Event bookmarked' : 'Bookmark removed',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Unable to update bookmark',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const urgentAnnouncements = announcements.filter((a) => a.priority === 'urgent');
  const featuredEvents = events.filter((e) => e.is_featured).slice(0, 3);
  const displayFeatured = featuredEvents.length > 0 ? featuredEvents : events.slice(0, 3);

  const weekRange = getDateRangeForPreset('this_week');
  const eventsThisWeek = events
    .filter(
      (e) =>
        e.status === 'approved' &&
        (!weekRange.start || e.event_date >= weekRange.start) &&
        (!weekRange.end || e.event_date <= weekRange.end)
    )
    .slice(0, 3);

  const upcomingEvents = events.filter((e) => e.status === 'approved').slice(0, 6);

  return (
    <div>
      {/* Urgent Announcement Ticker */}
      {urgentAnnouncements.length > 0 && (
        <div className="border-b border-red-200 bg-red-600 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6 sm:text-sm lg:px-8">
            <div className="flex items-center gap-2 font-medium">
              <Megaphone className="h-4 w-4 shrink-0 text-[#F2A541]" />
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Urgent
              </span>
              <span className="line-clamp-1">{urgentAnnouncements[0].title}</span>
            </div>
            <Link
              to="/announcements"
              className="font-semibold text-white underline underline-offset-2 hover:text-amber-200"
            >
              Read updates →
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#10243E] via-[#17365D] to-[#2F6690] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F2A541]/15 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#F2A541] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              INT335 P17 · Too Many Posters, Too Little Signal
            </div>
            <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Discover What&apos;s Happening on Campus.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Stop missing the events that matter. Explore all campus activities in one place.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search hackathons, workshops, clubs, or venues..."
                  aria-label="Search campus events"
                  className="w-full rounded-xl py-3 pl-11 pr-4 text-sm text-[#10243E] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2A541] px-6 py-3 text-sm font-bold text-[#10243E] transition hover:bg-[#DC8B22] hover:text-white"
              >
                <Search className="h-4 w-4" />
                Search Events
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#17365D] shadow-xs transition hover:bg-slate-100"
              >
                <Compass className="h-4 w-4 text-[#2F6690]" />
                Explore Events
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Unconfigured DB Notice on Home */}
      {!canConnect && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#10243E]">
              Database Connection Needed for Live Events
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Campus Connect loads published events, clubs, and announcements directly from Supabase
              PostgreSQL. Configure your <code className="font-mono text-xs">.env</code> file or
              launch Offline Preview Mode to test the full platform with fictional sample events.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/setup"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-[#17365D] hover:bg-slate-50"
              >
                Supabase Setup Guide
              </Link>
              <button
                type="button"
                onClick={() => enableOfflinePreview('student')}
                className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
              >
                Preview UI with Sample Data
              </button>
            </div>
          </div>
        </section>
      )}

      {canConnect && error && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <p className="font-semibold">Unable to load events from database</p>
            <p className="mt-1">{error}</p>
          </div>
        </section>
      )}

      {canConnect && !error && (
        <>
          {/* Featured Events */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
                  Spotlight
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#10243E] sm:text-3xl">
                  Featured Campus Events
                </h2>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
              >
                View all events <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : displayFeatured.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                No published events found yet. Club coordinators can submit events for approval.
              </div>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {displayFeatured.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    isBookmarked={bookmarkedIds.has(ev.id)}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Events This Week */}
          <section className="border-y border-slate-200/80 bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F2A541]">
                    Happening Soon
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#10243E]">
                    Events This Week
                  </h2>
                </div>
                <Link
                  to="/events?date=this_week"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
                >
                  See weekly schedule <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {loading ? (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : eventsThisWeek.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No events scheduled within the next 7 days.
                </p>
              ) : (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {eventsThisWeek.map((ev) => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      isBookmarked={bookmarkedIds.has(ev.id)}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Popular Categories */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
                  Browse by Interest
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#10243E]">
                  Popular Categories
                </h2>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
              >
                All categories <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {categories.slice(0, 10).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/events?category=${encodeURIComponent(cat.id)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-[#2F6690]/50 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${cat.color}18` }}
                    >
                      <CategoryIcon name={cat.icon} color={cat.color} className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {cat.event_count ?? 0}
                    </span>
                  </div>
                  <div className="mt-3">
                    <h3 className="font-display text-sm font-bold text-[#10243E] group-hover:text-[#2F6690]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Upcoming Events + Latest Announcements */}
          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#10243E]">
                    <Calendar className="h-5 w-5 text-[#2F6690]" />
                    Upcoming Events
                  </h2>
                  <Link
                    to="/events"
                    className="text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
                  >
                    Explore all →
                  </Link>
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {upcomingEvents.slice(0, 4).map((ev) => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      isBookmarked={bookmarkedIds.has(ev.id)}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#10243E]">
                    <Bell className="h-5 w-5 text-[#F2A541]" />
                    Latest Announcements
                  </h2>
                  <Link
                    to="/announcements"
                    className="text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
                  >
                    View all →
                  </Link>
                </div>
                <div className="mt-5 space-y-3.5">
                  {announcements.slice(0, 4).map((ann) => {
                    const meta = PRIORITY_META[ann.priority];
                    return (
                      <div
                        key={ann.id}
                        className={`rounded-2xl border p-4 shadow-xs ${meta.cardClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {formatRelativeDateTime(ann.created_at)}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#10243E]">{ann.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {ann.description}
                        </p>
                        {ann.event && (
                          <Link
                            to={`/events/${ann.event.id}`}
                            className="mt-2 inline-block text-xs font-semibold text-[#2F6690] hover:underline"
                          >
                            Related: {ann.event.title} →
                          </Link>
                        )}
                      </div>
                    );
                  })}
                  {announcements.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                      No published announcements right now.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Clubs on Campus */}
          <section className="border-t border-slate-200 bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
                    Organizers
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#10243E]">
                    Clubs on Campus
                  </h2>
                </div>
                <Link
                  to="/events"
                  className="text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
                >
                  Filter by club →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {clubs.slice(0, 6).map((club) => (
                  <Link
                    key={club.id}
                    to={`/events?club=${encodeURIComponent(club.id)}`}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 transition hover:border-[#2F6690]/50 hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#17365D] text-white">
                      <Building2 className="h-5 w-5 text-[#F2A541]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-sm font-bold text-[#10243E]">
                        {club.club_name}
                      </h3>
                      {club.category_focus && (
                        <p className="text-xs font-medium text-[#2F6690]">
                          {club.category_focus}
                        </p>
                      )}
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {club.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
