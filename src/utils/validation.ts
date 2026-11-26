import type { ComputedLifecycleStatus, EventFormInput } from '../types/database';

export const ALLOWED_POSTER_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const MAX_POSTER_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validatePosterFile(file: File): string | null {
  if (!ALLOWED_POSTER_TYPES.includes(file.type as (typeof ALLOWED_POSTER_TYPES)[number])) {
    return 'Invalid file type. Only JPG, JPEG, PNG, and WebP images are allowed.';
  }
  if (file.size > MAX_POSTER_SIZE_BYTES) {
    return 'Poster image must be 5 MB or smaller.';
  }
  return null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface EventValidationErrors {
  [key: string]: string;
}

export function validateEventForm(
  input: EventFormInput,
  options: { hasPosterFile?: boolean } = {}
): EventValidationErrors {
  const errors: EventValidationErrors = {};

  if (!input.title.trim() || input.title.trim().length < 3) {
    errors.title = 'Event title must be at least 3 characters.';
  }

  if (!input.category_id) {
    errors.category_id = 'Please select an event category.';
  }

  if (!input.poster_url.trim() && !options.hasPosterFile) {
    errors.poster_url = 'An event poster image is required.';
  }

  if (!input.short_description.trim() || input.short_description.trim().length < 10) {
    errors.short_description = 'Short description must be at least 10 characters.';
  }

  if (!input.full_description.trim() || input.full_description.trim().length < 20) {
    errors.full_description = 'Full description must be at least 20 characters.';
  }

  if (!input.event_date) {
    errors.event_date = 'Event date is required.';
  } else if (Number.isNaN(Date.parse(input.event_date))) {
    errors.event_date = 'Please provide a valid event date.';
  }

  if (!input.start_time) {
    errors.start_time = 'Start time is required.';
  }

  if (!input.end_time) {
    errors.end_time = 'End time is required.';
  }

  if (input.start_time && input.end_time && input.end_time <= input.start_time) {
    errors.end_time = 'End time must be later than start time.';
  }

  if (!input.venue.trim() || input.venue.trim().length < 2) {
    errors.venue = 'Event venue is required.';
  }

  if (input.registration_deadline) {
    if (Number.isNaN(Date.parse(input.registration_deadline))) {
      errors.registration_deadline = 'Registration deadline is invalid.';
    } else if (input.event_date && input.registration_deadline > input.event_date) {
      errors.registration_deadline = 'Registration deadline cannot be after the event date.';
    }
  }

  if (input.registration_url.trim() && !isValidHttpUrl(input.registration_url)) {
    errors.registration_url = 'Registration URL must start with http:// or https://.';
  }

  if (!input.contact_person.trim()) {
    errors.contact_person = 'Contact person name is required.';
  }

  if (!input.contact_email.trim()) {
    errors.contact_email = 'Contact email is required.';
  } else if (!isValidEmail(input.contact_email)) {
    errors.contact_email = 'Please enter a valid contact email address.';
  }

  return errors;
}

export function toLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateRangeForPreset(
  preset: 'all' | 'today' | 'tomorrow' | 'this_week' | 'this_month' | 'custom',
  customStart = '',
  customEnd = '',
  referenceDate: Date = new Date()
): { start?: string; end?: string } {
  const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());

  switch (preset) {
    case 'today': {
      const iso = toLocalDateISO(today);
      return { start: iso, end: iso };
    }
    case 'tomorrow': {
      const tmr = new Date(today);
      tmr.setDate(tmr.getDate() + 1);
      const iso = toLocalDateISO(tmr);
      return { start: iso, end: iso };
    }
    case 'this_week': {
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() + 6);
      return { start: toLocalDateISO(today), end: toLocalDateISO(weekEnd) };
    }
    case 'this_month': {
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { start: toLocalDateISO(today), end: toLocalDateISO(monthEnd) };
    }
    case 'custom': {
      return {
        start: customStart || undefined,
        end: customEnd || undefined,
      };
    }
    default:
      return {};
  }
}

export function getEventLifecycleStatus(
  eventDate: string,
  startTime: string,
  endTime: string,
  persistedStatus?: string,
  now: Date = new Date()
): ComputedLifecycleStatus {
  if (persistedStatus === 'completed') {
    return 'completed';
  }
  const todayIso = toLocalDateISO(now);
  if (eventDate < todayIso) {
    return 'completed';
  }
  if (eventDate > todayIso) {
    return 'upcoming';
  }
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const startMinutes = (sh || 0) * 60 + (sm || 0);
  const endMinutes = (eh || 0) * 60 + (em || 0);

  if (currentMinutes < startMinutes) return 'upcoming';
  if (currentMinutes <= endMinutes) return 'ongoing';
  return 'completed';
}
