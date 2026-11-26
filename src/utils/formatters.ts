import type { AnnouncementPriority, EventStatus } from '../types/database';

export function formatEventDate(dateStr: string): string {
  if (!dateStr) return 'TBA';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return 'TBA';
  const [hourStr, minStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const min = Number(minStr);
  if (Number.isNaN(hour) || Number.isNaN(min)) return timeStr;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(min).padStart(2, '0')} ${period}`;
}

export function formatRelativeDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const EVENT_STATUS_META: Record<
  EventStatus,
  { label: string; bgClass: string; textClass: string; borderClass: string }
> = {
  draft: {
    label: 'Draft',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
  },
  pending_approval: {
    label: 'Pending Approval',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
  },
  approved: {
    label: 'Approved',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
  },
  rejected: {
    label: 'Rejected',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
  },
  completed: {
    label: 'Completed',
    bgClass: 'bg-blue-50',
    textClass: 'text-[#17365D]',
    borderClass: 'border-blue-200',
  },
};

export const PRIORITY_META: Record<
  AnnouncementPriority,
  { label: string; badgeClass: string; cardClass: string }
> = {
  urgent: {
    label: 'Urgent',
    badgeClass: 'bg-red-600 text-white',
    cardClass: 'border-red-200 bg-red-50/70',
  },
  important: {
    label: 'Important',
    badgeClass: 'bg-[#F2A541] text-[#10243E]',
    cardClass: 'border-amber-200 bg-amber-50/60',
  },
  normal: {
    label: 'Normal',
    badgeClass: 'bg-[#17365D]/10 text-[#17365D]',
    cardClass: 'border-slate-200 bg-white',
  },
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
