import { describe, expect, it } from 'vitest';
import {
  getDateRangeForPreset,
  getEventLifecycleStatus,
  validateEventForm,
  validatePosterFile,
} from '../utils/validation';

describe('validateEventForm', () => {
  const validInput = {
    title: 'Campus Coding Hackathon',
    category_id: 'cat-tech',
    poster_url: 'https://example.com/poster.png',
    short_description: 'A 24-hour campus coding sprint for builders.',
    full_description:
      'Detailed full event description covering schedule, tracks, and judging criteria.',
    event_date: '2026-12-10',
    start_time: '09:00',
    end_time: '18:00',
    venue: 'Block 34 Auditorium',
    registration_deadline: '2026-12-09',
    registration_url: 'https://forms.gle/demo123',
    contact_person: 'Aarav Sharma',
    contact_email: 'coding@university.edu',
    instructions: 'Bring student ID card.',
    tags: 'hackathon, coding',
  };

  it('passes for complete valid input', () => {
    expect(validateEventForm(validInput)).toEqual({});
  });

  it('rejects end time earlier than or equal to start time', () => {
    const errors = validateEventForm({ ...validInput, start_time: '14:00', end_time: '12:00' });
    expect(errors.end_time).toMatch(/later than start time/i);
  });

  it('rejects registration deadline after event date', () => {
    const errors = validateEventForm({
      ...validInput,
      event_date: '2026-12-10',
      registration_deadline: '2026-12-12',
    });
    expect(errors.registration_deadline).toMatch(/cannot be after/i);
  });

  it('rejects invalid email and invalid registration URL', () => {
    const errors = validateEventForm({
      ...validInput,
      contact_email: 'not-an-email',
      registration_url: 'ftp://invalid.url',
    });
    expect(errors.contact_email).toBeDefined();
    expect(errors.registration_url).toBeDefined();
  });

  it('requires poster_url unless a poster file is selected', () => {
    const missingPoster = validateEventForm({ ...validInput, poster_url: '' });
    expect(missingPoster.poster_url).toBeDefined();

    const withFile = validateEventForm({ ...validInput, poster_url: '' }, { hasPosterFile: true });
    expect(withFile.poster_url).toBeUndefined();
  });
});

describe('validatePosterFile', () => {
  it('accepts valid PNG under 5 MB', () => {
    const file = new File(['abc'], 'poster.png', { type: 'image/png' });
    expect(validatePosterFile(file)).toBeNull();
  });

  it('rejects unsupported file types like SVG or PDF', () => {
    const file = new File(['<svg/>'], 'poster.svg', { type: 'image/svg+xml' });
    expect(validatePosterFile(file)).toMatch(/invalid file type/i);
  });
});

describe('date presets and lifecycle status', () => {
  it('computes today and this_week date ranges accurately', () => {
    const ref = new Date(2026, 10, 26); // Nov 26, 2026
    expect(getDateRangeForPreset('today', '', '', ref)).toEqual({
      start: '2026-11-26',
      end: '2026-11-26',
    });
    expect(getDateRangeForPreset('this_week', '', '', ref)).toEqual({
      start: '2026-11-26',
      end: '2026-12-02',
    });
  });

  it('computes upcoming, ongoing, and completed lifecycle states', () => {
    const refNow = new Date(2026, 10, 26, 15, 0); // 15:00
    expect(getEventLifecycleStatus('2026-11-26', '14:00', '17:00', 'approved', refNow)).toBe(
      'ongoing'
    );
    expect(getEventLifecycleStatus('2026-11-26', '18:00', '20:00', 'approved', refNow)).toBe(
      'upcoming'
    );
    expect(getEventLifecycleStatus('2026-11-25', '10:00', '12:00', 'approved', refNow)).toBe(
      'completed'
    );
  });
});
