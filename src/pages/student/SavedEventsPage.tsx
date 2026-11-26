import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass, Trash2 } from 'lucide-react';
import { EventCard } from '../../components/events/EventCard';
import { SkeletonCard } from '../../components/ui/SkeletonCard';
import { useToast } from '../../components/ui/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { campusService } from '../../services/campusService';
import type { Bookmark as BookmarkType } from '../../types/database';

export function SavedEventsPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const data = await campusService.getStudentBookmarks(profile.id);
        if (active) setBookmarks(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load bookmarks.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  const handleRemove = async (eventId: string) => {
    if (!profile) return;
    try {
      await campusService.toggleBookmark(profile.id, eventId, true);
      setBookmarks((prev) => prev.filter((b) => b.event_id !== eventId));
      showToast({ title: 'Removed from Saved Events', variant: 'info' });
    } catch (err) {
      showToast({
        title: 'Unable to remove bookmark',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2F6690]">
            Student Bookmarks
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#10243E]">
            My Saved Events
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Events you have bookmarked for quick access to timings, venues, and registration links.
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 rounded-xl bg-[#17365D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
        >
          <Compass className="h-4 w-4" /> Explore More Events
        </Link>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Bookmark className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="font-display mt-4 text-xl font-bold text-[#10243E]">
            No Saved Events Yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Click the bookmark icon on any event card or details page to save it here.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-block rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Campus Events
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map(
            (bm) =>
              bm.event && (
                <div key={bm.id} className="flex flex-col gap-2">
                  <EventCard
                    event={bm.event}
                    isBookmarked
                    onToggleBookmark={handleRemove}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove(bm.event_id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove Bookmark
                  </button>
                </div>
              )
          )}
        </div>
      )}
    </div>
  );
}
