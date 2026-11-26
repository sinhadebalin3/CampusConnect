import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { EventCard } from '../components/events/EventCard';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { campusService } from '../services/campusService';
import type {
  CampusEvent,
  Category,
  Club,
  ComputedLifecycleStatus,
  DateFilterPreset,
  EventFilters,
  EventSortOption,
} from '../types/database';

export function ExploreEventsPage() {
  const { profile, isConfigured, offlinePreview } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<EventFilters>(() => ({
    search: searchParams.get('q') ?? '',
    categoryId: searchParams.get('category') ?? 'all',
    datePreset: (searchParams.get('date') as DateFilterPreset) || 'all',
    customStartDate: searchParams.get('from') ?? '',
    customEndDate: searchParams.get('to') ?? '',
    clubId: searchParams.get('club') ?? 'all',
    lifecycleStatus:
      (searchParams.get('status') as 'all' | ComputedLifecycleStatus) || 'all',
    sortBy: (searchParams.get('sort') as EventSortOption) || 'nearest',
  }));

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canConnect = isConfigured || offlinePreview;

  // Sync URL query params for shareable filtered views
  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.search.trim()) next.set('q', filters.search.trim());
    if (filters.categoryId !== 'all') next.set('category', filters.categoryId);
    if (filters.datePreset !== 'all') next.set('date', filters.datePreset);
    if (filters.datePreset === 'custom' && filters.customStartDate) {
      next.set('from', filters.customStartDate);
    }
    if (filters.datePreset === 'custom' && filters.customEndDate) {
      next.set('to', filters.customEndDate);
    }
    if (filters.clubId !== 'all') next.set('club', filters.clubId);
    if (filters.lifecycleStatus !== 'all') next.set('status', filters.lifecycleStatus);
    if (filters.sortBy !== 'nearest') next.set('sort', filters.sortBy);
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  // Load filter dropdown options (categories + clubs) and student bookmarks
  useEffect(() => {
    if (!canConnect) return;
    let active = true;
    async function loadMeta() {
      try {
        const [cats, clbs] = await Promise.all([
          campusService.getCategoriesWithCounts(),
          campusService.getClubs(),
        ]);
        if (!active) return;
        setCategories(cats);
        setClubs(clbs);

        if (profile?.role === 'student') {
          const bms = await campusService.getStudentBookmarks(profile.id);
          if (active) setBookmarkedIds(new Set(bms.map((b) => b.event_id)));
        } else {
          setBookmarkedIds(new Set());
        }
      } catch {
        // main query handles surfacing errors
      }
    }
    void loadMeta();
    return () => {
      active = false;
    };
  }, [canConnect, profile]);

  const fetchFilteredEvents = useCallback(async () => {
    if (!canConnect) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await campusService.getPublishedEvents(filters);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch campus events.');
    } finally {
      setLoading(false);
    }
  }, [canConnect, filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchFilteredEvents();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchFilteredEvents]);

  const clearAllFilters = () => {
    setFilters({
      search: '',
      categoryId: 'all',
      datePreset: 'all',
      customStartDate: '',
      customEndDate: '',
      clubId: 'all',
      lifecycleStatus: 'all',
      sortBy: 'nearest',
    });
  };

  const handleToggleBookmark = async (eventId: string) => {
    if (!profile) {
      showToast({
        title: 'Sign in required',
        description: 'Log in as a student to save events.',
        variant: 'info',
      });
      navigate('/login');
      return;
    }
    if (profile.role !== 'student') {
      showToast({
        title: 'Student feature',
        description: 'Only student accounts maintain a Saved Events list.',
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
        title: next ? 'Saved to My Events' : 'Removed from Saved Events',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Bookmark failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.categoryId !== 'all' ||
    filters.datePreset !== 'all' ||
    filters.clubId !== 'all' ||
    filters.lifecycleStatus !== 'all' ||
    filters.sortBy !== 'nearest';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
            Event Discovery
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#10243E]">
            Explore Campus Events
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search and combine category, date, club, and status filters across published campus activities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#17365D]">
            {loading ? 'Searching...' : `${events.length} Matching Event${events.length === 1 ? '' : 's'}`}
          </span>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#17365D] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Search & Filters Panel */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search by event name, club, description, or venue..."
              aria-label="Search events"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#2F6690] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Sort events"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({ ...f, sortBy: e.target.value as EventSortOption }))
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-[#2F6690] focus:outline-none"
            >
              <option value="nearest">Sort: Nearest Upcoming</option>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear All Filters
              </button>
            )}
          </div>
        </div>

        {/* Multi-filter grid */}
        <div
          className={`mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4 ${
            mobileFiltersOpen ? 'grid' : 'hidden lg:grid'
          }`}
        >
          <div>
            <label
              htmlFor="filter-category"
              className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              <Filter className="h-3 w-3" /> Category
            </label>
            <select
              id="filter-category"
              value={filters.categoryId}
              onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2F6690] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-date"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Date Window
            </label>
            <select
              id="filter-date"
              value={filters.datePreset}
              onChange={(e) =>
                setFilters((f) => ({ ...f, datePreset: e.target.value as DateFilterPreset }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2F6690] focus:outline-none"
            >
              <option value="all">Any Date</option>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-club"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Organising Club
            </label>
            <select
              id="filter-club"
              value={filters.clubId}
              onChange={(e) => setFilters((f) => ({ ...f, clubId: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2F6690] focus:outline-none"
            >
              <option value="all">All Clubs</option>
              {clubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.club_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Event Status
            </label>
            <select
              id="filter-status"
              value={filters.lifecycleStatus}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  lifecycleStatus: e.target.value as 'all' | ComputedLifecycleStatus,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2F6690] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {filters.datePreset === 'custom' && (
            <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2 lg:col-span-4">
              <div>
                <label
                  htmlFor="filter-from"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  From Date
                </label>
                <input
                  id="filter-from"
                  type="date"
                  value={filters.customStartDate}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, customStartDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="filter-to"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  To Date
                </label>
                <input
                  id="filter-to"
                  type="date"
                  value={filters.customEndDate}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, customEndDate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Area */}
      {!canConnect ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h2 className="font-display text-lg font-bold text-[#10243E]">
            Supabase Database Required
          </h2>
          <p className="mt-2 text-sm text-slate-700">
            Configure Supabase in <code className="font-mono">.env</code> or enable Offline Preview
            Mode in the header to browse sample events.
          </p>
          <Link
            to="/setup"
            className="mt-4 inline-block rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Setup Guide
          </Link>
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-3 text-base font-semibold text-red-900">Error loading events</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void fetchFilteredEvents()}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <X className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-4 text-xl font-bold text-[#10243E]">
            No Matching Events Found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing one or more filters or broadening your search query.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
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
  );
}
