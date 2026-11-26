import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  Flag,
  Info,
  Mail,
  MapPin,
  Tag,
  User,
} from 'lucide-react';
import { EventCard } from '../components/events/EventCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { campusService } from '../services/campusService';
import type { CampusEvent } from '../types/database';
import { formatEventDate, formatTime12h } from '../utils/formatters';
import { getEventLifecycleStatus } from '../utils/validation';

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { profile, isConfigured, offlinePreview } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [related, setRelated] = useState<CampusEvent[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const canConnect = isConfigured || offlinePreview;

  useEffect(() => {
    let active = true;
    async function load() {
      if (!canConnect || !id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const ev = await campusService.getEventById(id);
        if (!active) return;
        setEvent(ev);
        if (ev) {
          const rel = await campusService.getRelatedEvents(ev);
          if (active) setRelated(rel);
          if (profile?.role === 'student') {
            const bms = await campusService.getStudentBookmarks(profile.id);
            if (active) setIsBookmarked(bms.some((b) => b.event_id === ev.id));
          }
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load event.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [canConnect, id, profile]);

  const handleBookmark = async () => {
    if (!event) return;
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
        description: 'Only student accounts can bookmark events.',
        variant: 'info',
      });
      return;
    }
    try {
      const next = await campusService.toggleBookmark(profile.id, event.id, isBookmarked);
      setIsBookmarked(next);
      showToast({
        title: next ? 'Bookmarked!' : 'Removed from saved events',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Could not update bookmark',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !event) return;
    if (reportReason.trim().length < 3) {
      showToast({ title: 'Please select or enter a report reason.', variant: 'warning' });
      return;
    }
    setSubmittingReport(true);
    try {
      await campusService.submitEventReport({
        reporter_id: profile.id,
        event_id: event.id,
        reason: reportReason,
        details: reportDetails,
      });
      showToast({
        title: 'Report submitted',
        description: 'Platform administrators have been notified.',
        variant: 'success',
      });
      setReportOpen(false);
      setReportReason('');
      setReportDetails('');
    } catch (err) {
      showToast({
        title: 'Failed to submit report',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded-lg bg-slate-200" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#10243E]">
          {error ? 'Error Loading Event' : 'Event Not Found'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error ?? 'This event may be unpublished, removed, or restricted.'}
        </p>
        <Link
          to="/events"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Explore Events
        </Link>
      </div>
    );
  }

  const lifecycle = getEventLifecycleStatus(
    event.event_date,
    event.start_time,
    event.end_time,
    event.status
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F6690] hover:text-[#17365D]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore Events
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        {/* Main Column */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="aspect-[16/9] w-full bg-slate-100">
              <img
                src={event.poster_url}
                alt={`${event.title} poster`}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                {event.category && (
                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                    style={{ backgroundColor: event.category.color }}
                  >
                    {event.category.name}
                  </span>
                )}
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold capitalize text-[#17365D]">
                  {lifecycle}
                </span>
                {event.status !== 'approved' && <StatusBadge status={event.status} />}
              </div>

              <h1 className="font-display mt-4 text-2xl font-bold text-[#10243E] sm:text-3xl">
                {event.title}
              </h1>

              <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#2F6690]">
                <Building2 className="h-4 w-4" />
                <span>Organised by {event.club?.club_name ?? 'Campus Club'}</span>
              </div>

              <p className="mt-5 text-base font-medium leading-relaxed text-slate-800">
                {event.short_description}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <h2 className="font-display text-lg font-bold text-[#10243E]">
                  About This Event
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {event.full_description}
                </p>
              </div>

              {event.instructions && (
                <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#17365D]">
                    <Info className="h-4 w-4 text-[#2F6690]" />
                    Important Instructions
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">
                    {event.instructions}
                  </p>
                </div>
              )}

              {event.tags && event.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <Tag className="h-4 w-4 text-slate-400" />
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Details & Actions */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#10243E]">
              Schedule & Venue
            </h2>

            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6690]" />
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Event Date</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatEventDate(event.event_date)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6690]" />
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Timing</dt>
                  <dd className="font-medium text-slate-800">
                    {formatTime12h(event.start_time)} – {formatTime12h(event.end_time)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6690]" />
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">Venue</dt>
                  <dd className="font-medium text-slate-800">{event.venue}</dd>
                </div>
              </div>

              {event.registration_deadline && (
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#F2A541]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase text-slate-500">
                      Registration Deadline
                    </dt>
                    <dd className="font-semibold text-amber-800">
                      {formatEventDate(event.registration_deadline)}
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            {/* Registration CTA */}
            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
              {event.registration_url ? (
                <a
                  href={event.registration_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#17365D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#10243E]"
                >
                  Register Externally
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  No external registration link was provided for this event. Check the event
                  instructions or contact the organizer below.
                </div>
              )}

              <button
                type="button"
                onClick={handleBookmark}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  isBookmarked
                    ? 'border-[#F2A541] bg-[#F2A541]/15 text-[#10243E]'
                    : 'border-slate-200 bg-white text-[#17365D] hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current text-[#F2A541]' : ''}`} />
                {isBookmarked ? 'Saved in Bookmarks' : 'Bookmark Event'}
              </button>
            </div>
          </div>

          {/* Contact Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-[#10243E]">
              Organizer Contact
            </h2>
            <div className="mt-3 space-y-2.5 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-[#2F6690]" />
                <span>{event.contact_person}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#2F6690]" />
                <a
                  href={`mailto:${event.contact_email}`}
                  className="truncate text-[#2F6690] hover:underline"
                >
                  {event.contact_email}
                </a>
              </div>
            </div>

            {profile && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setReportOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report inaccurate details or issue
                </button>

                {reportOpen && (
                  <form onSubmit={handleReportSubmit} className="mt-3 space-y-2.5">
                    <select
                      required
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="">Select reason...</option>
                      <option value="Outdated or incorrect timing/venue">
                        Outdated or incorrect timing/venue
                      </option>
                      <option value="Broken registration link">Broken registration link</option>
                      <option value="Duplicate or spam listing">Duplicate or spam listing</option>
                      <option value="Inappropriate content">Inappropriate content</option>
                    </select>
                    <textarea
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Additional context (optional)..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={submittingReport}
                      className="w-full rounded-xl bg-red-600 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      {submittingReport ? 'Sending...' : 'Submit Report'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Related Events */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="font-display text-2xl font-bold text-[#10243E]">
            Related Campus Events
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
