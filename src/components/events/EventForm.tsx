import React, { useEffect, useState } from 'react';
import { ImagePlus, Save, Send, UploadCloud } from 'lucide-react';
import { campusService } from '../../services/campusService';
import type { CampusEvent, Category, EventFormInput } from '../../types/database';
import {
  validateEventForm,
  validatePosterFile,
  type EventValidationErrors,
} from '../../utils/validation';

interface EventFormProps {
  clubId: string;
  categories: Category[];
  initialEvent?: CampusEvent | null;
  onSubmitEvent: (
    payload: EventFormInput,
    mode: 'draft' | 'pending_approval',
    posterFile: File | null
  ) => Promise<void>;
  onCancel?: () => void;
}

const EMPTY_FORM: EventFormInput = {
  title: '',
  category_id: '',
  poster_url: '',
  short_description: '',
  full_description: '',
  event_date: '',
  start_time: '',
  end_time: '',
  venue: '',
  registration_deadline: '',
  registration_url: '',
  contact_person: '',
  contact_email: '',
  instructions: '',
  tags: '',
};

export function EventForm({
  clubId,
  categories,
  initialEvent,
  onSubmitEvent,
  onCancel,
}: EventFormProps) {
  const [form, setForm] = useState<EventFormInput>(EMPTY_FORM);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string>('');
  const [errors, setErrors] = useState<EventValidationErrors>({});
  const [submittingMode, setSubmittingMode] = useState<'draft' | 'pending_approval' | null>(null);

  useEffect(() => {
    if (initialEvent) {
      setForm({
        title: initialEvent.title,
        category_id: initialEvent.category_id,
        poster_url: initialEvent.poster_url,
        short_description: initialEvent.short_description,
        full_description: initialEvent.full_description,
        event_date: initialEvent.event_date,
        start_time: initialEvent.start_time.slice(0, 5),
        end_time: initialEvent.end_time.slice(0, 5),
        venue: initialEvent.venue,
        registration_deadline: initialEvent.registration_deadline ?? '',
        registration_url: initialEvent.registration_url ?? '',
        contact_person: initialEvent.contact_person,
        contact_email: initialEvent.contact_email,
        instructions: initialEvent.instructions ?? '',
        tags: (initialEvent.tags ?? []).join(', '),
      });
      setPosterPreview(initialEvent.poster_url);
      setPosterFile(null);
    } else {
      setForm(EMPTY_FORM);
      setPosterPreview('');
      setPosterFile(null);
    }
    setErrors({});
  }, [initialEvent]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileError = validatePosterFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, poster_url: fileError }));
      return;
    }

    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.poster_url;
      return copy;
    });
    setPosterFile(file);
    const localUrl = URL.createObjectURL(file);
    setPosterPreview(localUrl);
  };

  const handleAction = async (mode: 'draft' | 'pending_approval') => {
    const validationErrors = validateEventForm(form, {
      hasPosterFile: Boolean(posterFile),
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmittingMode(mode);
    try {
      let finalPosterUrl = form.poster_url;
      if (posterFile) {
        finalPosterUrl = await campusService.uploadPoster(posterFile, clubId);
      }
      await onSubmitEvent(
        {
          ...form,
          poster_url: finalPosterUrl,
        },
        mode,
        posterFile
      );
    } finally {
      setSubmittingMode(null);
    }
  };

  const fieldError = (key: string) =>
    errors[key] ? <p className="mt-1 text-xs font-medium text-red-600">{errors[key]}</p> : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleAction('pending_approval');
      }}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      noValidate
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#10243E]">
            {initialEvent ? 'Edit Club Event' : 'Create New Event'}
          </h2>
          <p className="text-xs text-slate-500">
            Save as a draft anytime, or submit for Administrator approval before public publishing.
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel Editing
          </button>
        )}
      </div>

      {/* 1. Title & Category */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-title" className="block text-sm font-medium text-slate-700">
            1. Event Title *
          </label>
          <input
            id="ev-title"
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g., Campus AI Builders Hackathon"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#2F6690] focus:outline-none"
          />
          {fieldError('title')}
        </div>

        <div>
          <label htmlFor="ev-cat" className="block text-sm font-medium text-slate-700">
            2. Event Category *
          </label>
          <select
            id="ev-cat"
            value={form.category_id}
            onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#2F6690] focus:outline-none"
          >
            <option value="">Select category...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {fieldError('category_id')}
        </div>
      </div>

      {/* 3. Poster Upload & Preview */}
      <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 sm:p-5">
        <label className="block text-sm font-medium text-slate-700">
          3. Event Poster * (JPG, JPEG, PNG, WebP · max 5 MB)
        </label>
        <div className="mt-3 grid gap-4 md:grid-cols-2 md:items-center">
          <div className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition hover:border-[#2F6690]">
              <UploadCloud className="h-7 w-7 text-[#2F6690]" />
              <span className="mt-2 text-xs font-semibold text-[#17365D]">
                {posterFile ? posterFile.name : 'Click to upload poster image'}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                Stored securely in Supabase Storage
              </span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div>
              <label htmlFor="ev-poster-url" className="block text-xs font-medium text-slate-600">
                Or provide an existing poster image URL:
              </label>
              <input
                id="ev-poster-url"
                type="url"
                value={form.poster_url}
                onChange={(e) => {
                  setForm((f) => ({ ...f, poster_url: e.target.value }));
                  if (!posterFile) setPosterPreview(e.target.value);
                }}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#2F6690] focus:outline-none"
              />
            </div>
            {fieldError('poster_url')}
          </div>

          <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
            {posterPreview ? (
              <img
                src={posterPreview}
                alt="Poster preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <ImagePlus className="h-8 w-8" />
                <span className="mt-1 text-xs">Poster preview</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 & 5. Descriptions */}
      <div>
        <label htmlFor="ev-short" className="block text-sm font-medium text-slate-700">
          4. Short Description *
        </label>
        <input
          id="ev-short"
          type="text"
          value={form.short_description}
          onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))}
          placeholder="Concise 1–2 sentence summary shown on event cards"
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#2F6690] focus:outline-none"
        />
        {fieldError('short_description')}
      </div>

      <div>
        <label htmlFor="ev-full" className="block text-sm font-medium text-slate-700">
          5. Full Description *
        </label>
        <textarea
          id="ev-full"
          rows={4}
          value={form.full_description}
          onChange={(e) => setForm((f) => ({ ...f, full_description: e.target.value }))}
          placeholder="Complete agenda, eligibility, prizes, speakers, and what students will learn..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#2F6690] focus:outline-none"
        />
        {fieldError('full_description')}
      </div>

      {/* 6, 7, 8, 9. Schedule & Venue */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="ev-date" className="block text-sm font-medium text-slate-700">
            6. Event Date *
          </label>
          <input
            id="ev-date"
            type="date"
            value={form.event_date}
            onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          {fieldError('event_date')}
        </div>

        <div>
          <label htmlFor="ev-start" className="block text-sm font-medium text-slate-700">
            7. Start Time *
          </label>
          <input
            id="ev-start"
            type="time"
            value={form.start_time}
            onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          {fieldError('start_time')}
        </div>

        <div>
          <label htmlFor="ev-end" className="block text-sm font-medium text-slate-700">
            8. End Time *
          </label>
          <input
            id="ev-end"
            type="time"
            value={form.end_time}
            onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          {fieldError('end_time')}
        </div>

        <div>
          <label htmlFor="ev-venue" className="block text-sm font-medium text-slate-700">
            9. Venue *
          </label>
          <input
            id="ev-venue"
            type="text"
            value={form.venue}
            onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
            placeholder="e.g., Block 34 Auditorium"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          {fieldError('venue')}
        </div>
      </div>

      {/* 10, 11. Registration */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-deadline" className="block text-sm font-medium text-slate-700">
            10. Registration Deadline (Optional)
          </label>
          <input
            id="ev-deadline"
            type="date"
            value={form.registration_deadline}
            onChange={(e) => setForm((f) => ({ ...f, registration_deadline: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          {fieldError('registration_deadline')}
        </div>

        <div>
          <label htmlFor="ev-reg-url" className="block text-sm font-medium text-slate-700">
            11. Registration URL (Optional)
          </label>
          <input
            id="ev-reg-url"
            type="url"
            value={form.registration_url}
            onChange={(e) => setForm((f) => ({ ...f, registration_url: e.target.value }))}
            placeholder="https://forms.gle/..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          {fieldError('registration_url')}
        </div>
      </div>

      {/* 12, 13. Contact */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-cperson" className="block text-sm font-medium text-slate-700">
            12. Contact Person *
          </label>
          <input
            id="ev-cperson"
            type="text"
            value={form.contact_person}
            onChange={(e) => setForm((f) => ({ ...f, contact_person: e.target.value }))}
            placeholder="Coordinator full name"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          {fieldError('contact_person')}
        </div>

        <div>
          <label htmlFor="ev-cemail" className="block text-sm font-medium text-slate-700">
            13. Contact Email *
          </label>
          <input
            id="ev-cemail"
            type="email"
            value={form.contact_email}
            onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
            placeholder="club@university.edu"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          {fieldError('contact_email')}
        </div>
      </div>

      {/* 14, 15. Instructions & Tags */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-inst" className="block text-sm font-medium text-slate-700">
            14. Event Instructions (Optional)
          </label>
          <textarea
            id="ev-inst"
            rows={2}
            value={form.instructions}
            onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
            placeholder="ID card rules, items to bring, dress code..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ev-tags" className="block text-sm font-medium text-slate-700">
            15. Event Tags (Optional, comma-separated)
          </label>
          <input
            id="ev-tags"
            type="text"
            value={form.tags}
            onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
            placeholder="hackathon, coding, prizes"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          disabled={submittingMode !== null}
          onClick={() => void handleAction('draft')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#17365D] transition hover:bg-slate-50 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submittingMode === 'draft' ? 'Saving Draft...' : 'Save as Draft'}
        </button>

        <button
          type="submit"
          disabled={submittingMode !== null}
          className="inline-flex items-center gap-2 rounded-xl bg-[#17365D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10243E] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submittingMode === 'pending_approval'
            ? 'Submitting...'
            : 'Submit for Admin Approval'}
        </button>
      </div>
    </form>
  );
}
