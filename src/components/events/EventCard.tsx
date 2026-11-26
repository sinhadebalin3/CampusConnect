import { Link } from 'react-router-dom';
import { Bookmark, Calendar, Clock, MapPin, Building2, ArrowRight } from 'lucide-react';
import type { CampusEvent } from '../../types/database';
import { formatEventDate, formatTime12h } from '../../utils/formatters';
import { getEventLifecycleStatus } from '../../utils/validation';

interface EventCardProps {
  event: CampusEvent;
  isBookmarked?: boolean;
  onToggleBookmark?: (eventId: string) => void;
  bookmarkDisabled?: boolean;
}

export function EventCard({
  event,
  isBookmarked = false,
  onToggleBookmark,
  bookmarkDisabled = false,
}: EventCardProps) {
  const lifecycle = getEventLifecycleStatus(
    event.event_date,
    event.start_time,
    event.end_time,
    event.status
  );

  const lifecyclePill = {
    upcoming: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ongoing: 'bg-amber-50 text-amber-800 border-amber-200',
    completed: 'bg-slate-100 text-slate-600 border-slate-200',
  }[lifecycle];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#2F6690]/40 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Link to={`/events/${event.id}`} className="block h-full w-full">
          <img
            src={event.poster_url}
            alt={`${event.title} poster`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80';
            }}
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {event.category && (
            <span
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow-xs"
              style={{ backgroundColor: event.category.color || '#2F6690' }}
            >
              {event.category.name}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize shadow-xs ${lifecyclePill}`}
          >
            {lifecycle}
          </span>
        </div>

        {onToggleBookmark && (
          <button
            type="button"
            disabled={bookmarkDisabled}
            onClick={() => onToggleBookmark(event.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark event'}
            title={isBookmarked ? 'Remove from Saved Events' : 'Save Event'}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition ${
              isBookmarked
                ? 'border-[#F2A541] bg-[#F2A541] text-[#10243E]'
                : 'border-white/80 bg-white/90 text-slate-700 hover:bg-white hover:text-[#17365D]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2F6690]">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{event.club?.club_name ?? 'Campus Club'}</span>
        </div>

        <Link to={`/events/${event.id}`} className="mt-1.5 block">
          <h3 className="font-display line-clamp-2 text-lg font-bold text-[#10243E] transition group-hover:text-[#2F6690]">
            {event.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {event.short_description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#2F6690]" />
            <span className="font-medium text-slate-800">{formatEventDate(event.event_date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#2F6690]" />
            <span>
              {formatTime12h(event.start_time)} – {formatTime12h(event.end_time)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2F6690]" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        <div className="mt-4 pt-1">
          <Link
            to={`/events/${event.id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5F7FA] px-4 py-2.5 text-sm font-semibold text-[#17365D] transition hover:bg-[#17365D] hover:text-white"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
