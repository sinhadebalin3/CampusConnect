import { demoStore } from '../lib/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Announcement,
  AnnouncementPriority,
  AnnouncementStatus,
  Bookmark,
  CampusEvent,
  Category,
  Club,
  ClubMembership,
  EventFilters,
  EventFormInput,
  EventReport,
  EventStatus,
  Profile,
  ReportStatus,
  UserRole,
} from '../types/database';
import { slugify } from '../utils/formatters';
import { getDateRangeForPreset, getEventLifecycleStatus, toLocalDateISO } from '../utils/validation';

const PREVIEW_MODE_KEY = 'campus_connect_offline_preview';

export function isOfflinePreviewEnabled(): boolean {
  if (isSupabaseConfigured) return false;
  try {
    return window.sessionStorage.getItem(PREVIEW_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOfflinePreviewEnabled(enabled: boolean): void {
  try {
    if (enabled) {
      window.sessionStorage.setItem(PREVIEW_MODE_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(PREVIEW_MODE_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

function assertBackendAvailable(): void {
  if (!isSupabaseConfigured && !isOfflinePreviewEnabled()) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (or enable Offline Preview Mode).'
    );
  }
}

const EVENT_SELECT = `
  *,
  club:clubs(*),
  category:categories(*)
`;

function filterAndSortEventsInMemory(
  items: CampusEvent[],
  filters: EventFilters
): CampusEvent[] {
  const query = filters.search.trim().toLowerCase();
  const { start, end } = getDateRangeForPreset(
    filters.datePreset,
    filters.customStartDate,
    filters.customEndDate
  );

  const filtered = items.filter((ev) => {
    if (filters.categoryId !== 'all' && ev.category_id !== filters.categoryId) {
      return false;
    }
    if (filters.clubId !== 'all' && ev.club_id !== filters.clubId) {
      return false;
    }
    if (start && ev.event_date < start) {
      return false;
    }
    if (end && ev.event_date > end) {
      return false;
    }
    if (filters.lifecycleStatus !== 'all') {
      const lifecycle = getEventLifecycleStatus(
        ev.event_date,
        ev.start_time,
        ev.end_time,
        ev.status
      );
      if (lifecycle !== filters.lifecycleStatus) return false;
    }
    if (query) {
      const haystack = [
        ev.title,
        ev.short_description,
        ev.full_description,
        ev.venue,
        ev.club?.club_name ?? '',
        ev.category?.name ?? '',
        ...(ev.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'newest') {
    sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
  } else if (filters.sortBy === 'oldest') {
    sorted.sort((a, b) => a.created_at.localeCompare(b.created_at));
  } else {
    const todayIso = toLocalDateISO(new Date());
    sorted.sort((a, b) => {
      const aPast = a.status === 'completed' || a.event_date < todayIso;
      const bPast = b.status === 'completed' || b.event_date < todayIso;
      if (aPast !== bPast) return aPast ? 1 : -1;
      const dateCmp = aPast
        ? b.event_date.localeCompare(a.event_date)
        : a.event_date.localeCompare(b.event_date);
      return dateCmp !== 0 ? dateCmp : a.start_time.localeCompare(b.start_time);
    });
  }
  return sorted;
}

export const campusService = {
  // ---------------------------------------------------------------------------
  // CATEGORIES & CLUBS
  // ---------------------------------------------------------------------------
  async getCategoriesWithCounts(): Promise<Category[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.categories.map((cat) => ({
        ...cat,
        event_count: demoStore.events.filter(
          (ev) => ev.category_id === cat.id && (ev.status === 'approved' || ev.status === 'completed')
        ).length,
      }));
    }

    const [{ data: categories, error: catErr }, { data: events, error: evErr }] =
      await Promise.all([
        supabase.from('categories').select('*').order('display_order', { ascending: true }),
        supabase.from('events').select('category_id, status').in('status', ['approved', 'completed']),
      ]);

    if (catErr) throw catErr;
    if (evErr) throw evErr;

    const counts = new Map<string, number>();
    for (const ev of events ?? []) {
      counts.set(ev.category_id, (counts.get(ev.category_id) ?? 0) + 1);
    }

    return (categories ?? []).map((cat) => ({
      ...(cat as Category),
      event_count: counts.get(cat.id) ?? 0,
    }));
  },

  async saveCategory(
    payload: { id?: string; name: string; description: string; icon: string; color: string }
  ): Promise<Category> {
    assertBackendAvailable();
    const slug = slugify(payload.name);
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.categories.findIndex((c) => c.id === payload.id);
        if (idx === -1) throw new Error('Category not found.');
        demoStore.categories[idx] = { ...demoStore.categories[idx], ...payload, slug };
        return demoStore.categories[idx];
      }
      const created: Category = {
        id: `cat-${Date.now()}`,
        name: payload.name.trim(),
        slug,
        description: payload.description.trim(),
        icon: payload.icon,
        color: payload.color,
        display_order: demoStore.categories.length + 1,
      };
      demoStore.categories.push(created);
      return created;
    }

    if (payload.id) {
      const { data, error } = await supabase
        .from('categories')
        .update({
          name: payload.name.trim(),
          slug,
          description: payload.description.trim(),
          icon: payload.icon,
          color: payload.color,
        })
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw error;
      return data as Category;
    }

    const { data, error } = await supabase
      .from('categories')
      .insert({
        name: payload.name.trim(),
        slug,
        description: payload.description.trim(),
        icon: payload.icon,
        color: payload.color,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Category;
  },

  async deleteCategory(categoryId: string): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const used = demoStore.events.some((e) => e.category_id === categoryId);
      if (used) throw new Error('Cannot delete a category that has existing events.');
      demoStore.categories = demoStore.categories.filter((c) => c.id !== categoryId);
      return;
    }
    const { error } = await supabase.from('categories').delete().eq('id', categoryId);
    if (error) throw error;
  },

  async getClubs(): Promise<Club[]> {
    assertBackendAvailable();
    if (!supabase) {
      return [...demoStore.clubs].sort((a, b) => a.club_name.localeCompare(b.club_name));
    }
    const { data, error } = await supabase
      .from('clubs')
      .select('*')
      .order('club_name', { ascending: true });
    if (error) throw error;
    return (data ?? []) as Club[];
  },

  async createClub(payload: {
    club_name: string;
    description: string;
    contact_email: string;
    category_focus?: string;
  }): Promise<Club> {
    assertBackendAvailable();
    const slug = slugify(payload.club_name);
    if (!supabase) {
      const created: Club = {
        id: `club-${Date.now()}`,
        club_name: payload.club_name.trim(),
        slug,
        description: payload.description.trim(),
        contact_email: payload.contact_email.trim(),
        category_focus: payload.category_focus?.trim() || null,
        is_verified: true,
        created_at: new Date().toISOString(),
      };
      demoStore.clubs.push(created);
      return created;
    }

    const { data, error } = await supabase
      .from('clubs')
      .insert({
        club_name: payload.club_name.trim(),
        slug,
        description: payload.description.trim(),
        contact_email: payload.contact_email.trim(),
        category_focus: payload.category_focus?.trim() || null,
        is_verified: true,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Club;
  },

  // ---------------------------------------------------------------------------
  // PUBLIC EVENT DISCOVERY & DETAILS
  // ---------------------------------------------------------------------------
  async getPublishedEvents(filters?: Partial<EventFilters>): Promise<CampusEvent[]> {
    assertBackendAvailable();
    const merged: EventFilters = {
      search: filters?.search ?? '',
      categoryId: filters?.categoryId ?? 'all',
      datePreset: filters?.datePreset ?? 'all',
      customStartDate: filters?.customStartDate ?? '',
      customEndDate: filters?.customEndDate ?? '',
      clubId: filters?.clubId ?? 'all',
      lifecycleStatus: filters?.lifecycleStatus ?? 'all',
      sortBy: filters?.sortBy ?? 'nearest',
    };

    if (!supabase) {
      const published = demoStore.events.filter(
        (ev) => ev.status === 'approved' || ev.status === 'completed'
      );
      return filterAndSortEventsInMemory(published, merged);
    }

    let query = supabase
      .from('events')
      .select(EVENT_SELECT)
      .in('status', ['approved', 'completed']);

    if (merged.categoryId !== 'all') {
      query = query.eq('category_id', merged.categoryId);
    }
    if (merged.clubId !== 'all') {
      query = query.eq('club_id', merged.clubId);
    }

    const { start, end } = getDateRangeForPreset(
      merged.datePreset,
      merged.customStartDate,
      merged.customEndDate
    );
    if (start) {
      query = query.gte('event_date', start);
    }
    if (end) {
      query = query.lte('event_date', end);
    }

    if (merged.search.trim()) {
      const term = merged.search.trim().replace(/[%_]/g, '');
      query = query.or(
        `title.ilike.%${term}%,short_description.ilike.%${term}%,full_description.ilike.%${term}%,venue.ilike.%${term}%`
      );
    }

    if (merged.sortBy === 'newest') {
      query = query.order('created_at', { ascending: false });
    } else if (merged.sortBy === 'oldest') {
      query = query.order('created_at', { ascending: true });
    } else {
      query = query
        .order('event_date', { ascending: true })
        .order('start_time', { ascending: true });
    }

    const { data, error } = await query;
    if (error) throw error;

    const events = (data ?? []) as CampusEvent[];
    // Check club name / lifecycle status when search also matches club name or lifecycle filter is active
    return filterAndSortEventsInMemory(events, merged);
  },

  async getEventById(eventId: string): Promise<CampusEvent | null> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.events.find((e) => e.id === eventId) ?? null;
    }
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .eq('id', eventId)
      .maybeSingle();
    if (error) throw error;
    return (data as CampusEvent | null) ?? null;
  },

  async getRelatedEvents(event: CampusEvent): Promise<CampusEvent[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.events
        .filter(
          (e) =>
            e.id !== event.id &&
            (e.status === 'approved' || e.status === 'completed') &&
            (e.category_id === event.category_id || e.club_id === event.club_id)
        )
        .slice(0, 3);
    }
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .in('status', ['approved', 'completed'])
      .neq('id', event.id)
      .or(`category_id.eq.${event.category_id},club_id.eq.${event.club_id}`)
      .order('event_date', { ascending: true })
      .limit(3);
    if (error) throw error;
    return (data ?? []) as CampusEvent[];
  },

  // ---------------------------------------------------------------------------
  // CLUB MEMBER & ADMIN EVENT MANAGEMENT
  // ---------------------------------------------------------------------------
  async getClubEvents(clubId: string): Promise<CampusEvent[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.events
        .filter((e) => e.club_id === clubId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .eq('club_id', clubId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as CampusEvent[];
  },

  async getAllEventsForAdmin(): Promise<CampusEvent[]> {
    assertBackendAvailable();
    if (!supabase) {
      return [...demoStore.events].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as CampusEvent[];
  },

  async uploadPoster(file: File, clubId: string): Promise<string> {
    assertBackendAvailable();
    if (!supabase) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image preview.'));
        reader.readAsDataURL(file);
      });
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `posters/${clubId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('event-posters')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('event-posters').getPublicUrl(filePath);
    return data.publicUrl;
  },

  async createEvent(
    clubId: string,
    userId: string,
    input: EventFormInput,
    targetStatus: 'draft' | 'pending_approval'
  ): Promise<CampusEvent> {
    assertBackendAvailable();
    const tags = input.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (!supabase) {
      const club = demoStore.clubs.find((c) => c.id === clubId);
      const category = demoStore.categories.find((c) => c.id === input.category_id);
      const nowIso = new Date().toISOString();
      const created: CampusEvent = {
        id: `ev-${Date.now()}`,
        club_id: clubId,
        category_id: input.category_id,
        created_by: userId,
        title: input.title.trim(),
        short_description: input.short_description.trim(),
        full_description: input.full_description.trim(),
        poster_url: input.poster_url.trim(),
        event_date: input.event_date,
        start_time: input.start_time,
        end_time: input.end_time,
        venue: input.venue.trim(),
        registration_deadline: input.registration_deadline || null,
        registration_url: input.registration_url.trim() || null,
        contact_person: input.contact_person.trim(),
        contact_email: input.contact_email.trim(),
        instructions: input.instructions.trim() || null,
        tags,
        status: targetStatus,
        is_featured: false,
        created_at: nowIso,
        updated_at: nowIso,
        club,
        category,
      };
      demoStore.events.unshift(created);
      return created;
    }

    const { data, error } = await supabase
      .from('events')
      .insert({
        club_id: clubId,
        category_id: input.category_id,
        created_by: userId,
        title: input.title.trim(),
        short_description: input.short_description.trim(),
        full_description: input.full_description.trim(),
        poster_url: input.poster_url.trim(),
        event_date: input.event_date,
        start_time: input.start_time,
        end_time: input.end_time,
        venue: input.venue.trim(),
        registration_deadline: input.registration_deadline || null,
        registration_url: input.registration_url.trim() || null,
        contact_person: input.contact_person.trim(),
        contact_email: input.contact_email.trim(),
        instructions: input.instructions.trim() || null,
        tags,
        status: targetStatus,
      })
      .select(EVENT_SELECT)
      .single();

    if (error) throw error;
    return data as CampusEvent;
  },

  async updateEvent(
    eventId: string,
    input: EventFormInput,
    targetStatus?: EventStatus
  ): Promise<CampusEvent> {
    assertBackendAvailable();
    const tags = input.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (!supabase) {
      const idx = demoStore.events.findIndex((e) => e.id === eventId);
      if (idx === -1) throw new Error('Event not found.');
      const category = demoStore.categories.find((c) => c.id === input.category_id);
      demoStore.events[idx] = {
        ...demoStore.events[idx],
        category_id: input.category_id,
        category: category ?? demoStore.events[idx].category,
        title: input.title.trim(),
        short_description: input.short_description.trim(),
        full_description: input.full_description.trim(),
        poster_url: input.poster_url.trim(),
        event_date: input.event_date,
        start_time: input.start_time,
        end_time: input.end_time,
        venue: input.venue.trim(),
        registration_deadline: input.registration_deadline || null,
        registration_url: input.registration_url.trim() || null,
        contact_person: input.contact_person.trim(),
        contact_email: input.contact_email.trim(),
        instructions: input.instructions.trim() || null,
        tags,
        status: targetStatus ?? demoStore.events[idx].status,
        rejection_reason:
          targetStatus === 'pending_approval' ? null : demoStore.events[idx].rejection_reason,
        updated_at: new Date().toISOString(),
      };
      return demoStore.events[idx];
    }

    const updatePayload: Record<string, unknown> = {
      category_id: input.category_id,
      title: input.title.trim(),
      short_description: input.short_description.trim(),
      full_description: input.full_description.trim(),
      poster_url: input.poster_url.trim(),
      event_date: input.event_date,
      start_time: input.start_time,
      end_time: input.end_time,
      venue: input.venue.trim(),
      registration_deadline: input.registration_deadline || null,
      registration_url: input.registration_url.trim() || null,
      contact_person: input.contact_person.trim(),
      contact_email: input.contact_email.trim(),
      instructions: input.instructions.trim() || null,
      tags,
    };

    if (targetStatus) {
      updatePayload.status = targetStatus;
      if (targetStatus === 'pending_approval') {
        updatePayload.rejection_reason = null;
      }
    }

    const { data, error } = await supabase
      .from('events')
      .update(updatePayload)
      .eq('id', eventId)
      .select(EVENT_SELECT)
      .single();

    if (error) throw error;
    return data as CampusEvent;
  },

  async deleteEvent(eventId: string): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      demoStore.events = demoStore.events.filter((e) => e.id !== eventId);
      demoStore.bookmarks = demoStore.bookmarks.filter((b) => b.event_id !== eventId);
      return;
    }
    const { error } = await supabase.from('events').delete().eq('id', eventId);
    if (error) throw error;
  },

  async duplicateEventAsDraft(event: CampusEvent, userId: string): Promise<CampusEvent> {
    return this.createEvent(
      event.club_id,
      userId,
      {
        title: `${event.title} (Copy)`,
        category_id: event.category_id,
        poster_url: event.poster_url,
        short_description: event.short_description,
        full_description: event.full_description,
        event_date: event.event_date,
        start_time: event.start_time.slice(0, 5),
        end_time: event.end_time.slice(0, 5),
        venue: event.venue,
        registration_deadline: event.registration_deadline ?? '',
        registration_url: event.registration_url ?? '',
        contact_person: event.contact_person,
        contact_email: event.contact_email,
        instructions: event.instructions ?? '',
        tags: (event.tags ?? []).join(', '),
      },
      'draft'
    );
  },

  async reviewEvent(
    eventId: string,
    decision: 'approved' | 'rejected',
    adminId: string,
    rejectionReason?: string
  ): Promise<CampusEvent> {
    assertBackendAvailable();
    if (decision === 'rejected' && !rejectionReason?.trim()) {
      throw new Error('Please provide a clear rejection reason.');
    }

    if (!supabase) {
      const idx = demoStore.events.findIndex((e) => e.id === eventId);
      if (idx === -1) throw new Error('Event not found.');
      demoStore.events[idx] = {
        ...demoStore.events[idx],
        status: decision,
        rejection_reason: decision === 'rejected' ? rejectionReason!.trim() : null,
        approved_by: decision === 'approved' ? adminId : null,
        approved_at: decision === 'approved' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };
      return demoStore.events[idx];
    }

    const { data, error } = await supabase
      .from('events')
      .update({
        status: decision,
        rejection_reason: decision === 'rejected' ? rejectionReason!.trim() : null,
        approved_by: decision === 'approved' ? adminId : null,
        approved_at: decision === 'approved' ? new Date().toISOString() : null,
      })
      .eq('id', eventId)
      .select(EVENT_SELECT)
      .single();
    if (error) throw error;
    return data as CampusEvent;
  },

  async toggleFeaturedEvent(eventId: string, isFeatured: boolean): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const ev = demoStore.events.find((e) => e.id === eventId);
      if (ev) ev.is_featured = isFeatured;
      return;
    }
    const { error } = await supabase
      .from('events')
      .update({ is_featured: isFeatured })
      .eq('id', eventId);
    if (error) throw error;
  },

  // ---------------------------------------------------------------------------
  // ANNOUNCEMENTS
  // ---------------------------------------------------------------------------
  async getPublishedAnnouncements(): Promise<Announcement[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.announcements
        .filter((a) => a.status === 'published')
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const { data, error } = await supabase
      .from('announcements')
      .select('*, event:events(id, title, event_date), club:clubs(id, club_name, slug)')
      .eq('status', 'published')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Announcement[];
  },

  async getClubAnnouncements(clubId: string): Promise<Announcement[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.announcements
        .filter((a) => a.club_id === clubId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const { data, error } = await supabase
      .from('announcements')
      .select('*, event:events(id, title, event_date), club:clubs(id, club_name, slug)')
      .eq('club_id', clubId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Announcement[];
  },

  async getAllAnnouncementsForAdmin(): Promise<Announcement[]> {
    assertBackendAvailable();
    if (!supabase) {
      return [...demoStore.announcements].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    const { data, error } = await supabase
      .from('announcements')
      .select('*, event:events(id, title, event_date), club:clubs(id, club_name, slug)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Announcement[];
  },

  async createAnnouncement(payload: {
    title: string;
    description: string;
    category: string;
    priority: AnnouncementPriority;
    event_id?: string | null;
    club_id?: string | null;
    created_by: string;
    status: AnnouncementStatus;
  }): Promise<Announcement> {
    assertBackendAvailable();
    if (!supabase) {
      const event = payload.event_id
        ? demoStore.events.find((e) => e.id === payload.event_id) ?? null
        : null;
      const club = payload.club_id
        ? demoStore.clubs.find((c) => c.id === payload.club_id) ?? null
        : null;
      const created: Announcement = {
        id: `ann-${Date.now()}`,
        title: payload.title.trim(),
        description: payload.description.trim(),
        category: payload.category,
        priority: payload.priority,
        event_id: payload.event_id ?? null,
        club_id: payload.club_id ?? null,
        created_by: payload.created_by,
        status: payload.status,
        created_at: new Date().toISOString(),
        event: event
          ? { id: event.id, title: event.title, event_date: event.event_date }
          : null,
        club: club ? { id: club.id, club_name: club.club_name, slug: club.slug } : null,
      };
      demoStore.announcements.unshift(created);
      return created;
    }

    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title: payload.title.trim(),
        description: payload.description.trim(),
        category: payload.category,
        priority: payload.priority,
        event_id: payload.event_id || null,
        club_id: payload.club_id || null,
        created_by: payload.created_by,
        status: payload.status,
      })
      .select('*, event:events(id, title, event_date), club:clubs(id, club_name, slug)')
      .single();
    if (error) throw error;
    return data as Announcement;
  },

  async updateAnnouncementStatus(
    announcementId: string,
    status: AnnouncementStatus
  ): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const target = demoStore.announcements.find((a) => a.id === announcementId);
      if (target) target.status = status;
      return;
    }
    const { error } = await supabase
      .from('announcements')
      .update({ status })
      .eq('id', announcementId);
    if (error) throw error;
  },

  async deleteAnnouncement(announcementId: string): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      demoStore.announcements = demoStore.announcements.filter((a) => a.id !== announcementId);
      return;
    }
    const { error } = await supabase.from('announcements').delete().eq('id', announcementId);
    if (error) throw error;
  },

  // ---------------------------------------------------------------------------
  // BOOKMARKS (STUDENT)
  // ---------------------------------------------------------------------------
  async getStudentBookmarks(studentId: string): Promise<Bookmark[]> {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.bookmarks
        .filter((b) => b.student_id === studentId)
        .map((b) => ({
          ...b,
          event: demoStore.events.find((e) => e.id === b.event_id),
        }))
        .filter((b) => Boolean(b.event));
    }

    const { data, error } = await supabase
      .from('bookmarks')
      .select(`id, student_id, event_id, created_at, event:events(${EVENT_SELECT})`)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Bookmark[];
  },

  async toggleBookmark(studentId: string, eventId: string, isCurrentlySaved: boolean): Promise<boolean> {
    assertBackendAvailable();
    if (!supabase) {
      if (isCurrentlySaved) {
        demoStore.bookmarks = demoStore.bookmarks.filter(
          (b) => !(b.student_id === studentId && b.event_id === eventId)
        );
        return false;
      }
      demoStore.bookmarks.unshift({
        id: `bm-${Date.now()}`,
        student_id: studentId,
        event_id: eventId,
        created_at: new Date().toISOString(),
      });
      return true;
    }

    if (isCurrentlySaved) {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('student_id', studentId)
        .eq('event_id', eventId);
      if (error) throw error;
      return false;
    }

    const { error } = await supabase.from('bookmarks').insert({
      student_id: studentId,
      event_id: eventId,
    });
    if (error) throw error;
    return true;
  },

  // ---------------------------------------------------------------------------
  // REPORTS & ADMIN USER MANAGEMENT
  // ---------------------------------------------------------------------------
  async submitEventReport(payload: {
    reporter_id: string;
    event_id: string;
    reason: string;
    details?: string;
  }): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const ev = demoStore.events.find((e) => e.id === payload.event_id);
      const rep = demoStore.profiles.find((p) => p.id === payload.reporter_id);
      demoStore.reports.unshift({
        id: `rep-${Date.now()}`,
        reporter_id: payload.reporter_id,
        event_id: payload.event_id,
        reason: payload.reason.trim(),
        details: payload.details?.trim() || null,
        status: 'open',
        created_at: new Date().toISOString(),
        event: ev ? { id: ev.id, title: ev.title, status: ev.status } : null,
        reporter: rep ? { id: rep.id, full_name: rep.full_name, email: rep.email } : null,
      });
      return;
    }

    const { error } = await supabase.from('reports').insert({
      reporter_id: payload.reporter_id,
      event_id: payload.event_id,
      reason: payload.reason.trim(),
      details: payload.details?.trim() || null,
      status: 'open',
    });
    if (error) throw error;
  },

  async getReportsForAdmin(): Promise<EventReport[]> {
    assertBackendAvailable();
    if (!supabase) {
      return [...demoStore.reports];
    }
    const { data, error } = await supabase
      .from('reports')
      .select(
        '*, event:events(id, title, status), reporter:profiles!reports_reporter_id_fkey(id, full_name, email)'
      )
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as EventReport[];
  },

  async updateReportStatus(
    reportId: string,
    status: ReportStatus,
    adminNotes?: string
  ): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const report = demoStore.reports.find((r) => r.id === reportId);
      if (report) {
        report.status = status;
        if (adminNotes !== undefined) report.admin_notes = adminNotes;
      }
      return;
    }
    const { error } = await supabase
      .from('reports')
      .update({ status, admin_notes: adminNotes ?? null })
      .eq('id', reportId);
    if (error) throw error;
  },

  async getAllProfilesForAdmin(): Promise<
    Array<Profile & { club_memberships?: ClubMembership[] }>
  > {
    assertBackendAvailable();
    if (!supabase) {
      return demoStore.profiles.map((p) => ({
        ...p,
        club_memberships: demoStore.clubMemberships.filter((m) => m.profile_id === p.id),
      }));
    }

    const [{ data: profiles, error: pErr }, { data: memberships, error: mErr }] =
      await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('club_members').select('*, club:clubs(*)'),
      ]);
    if (pErr) throw pErr;
    if (mErr) throw mErr;

    const byProfile = new Map<string, ClubMembership[]>();
    for (const m of (memberships ?? []) as ClubMembership[]) {
      const list = byProfile.get(m.profile_id) ?? [];
      list.push(m);
      byProfile.set(m.profile_id, list);
    }

    return ((profiles ?? []) as Profile[]).map((p) => ({
      ...p,
      club_memberships: byProfile.get(p.id) ?? [],
    }));
  },

  async assignUserRoleAndClub(payload: {
    profileId: string;
    role: UserRole;
    clubId?: string | null;
    membershipRole?: 'president' | 'coordinator' | 'member';
    isActive?: boolean;
  }): Promise<void> {
    assertBackendAvailable();
    if (!supabase) {
      const p = demoStore.profiles.find((item) => item.id === payload.profileId);
      if (!p) throw new Error('Profile not found.');
      p.role = payload.role;
      if (payload.isActive !== undefined) p.is_active = payload.isActive;
      demoStore.clubMemberships = demoStore.clubMemberships.filter(
        (m) => m.profile_id !== payload.profileId
      );
      if (payload.role === 'club_member' && payload.clubId) {
        const club = demoStore.clubs.find((c) => c.id === payload.clubId);
        demoStore.clubMemberships.push({
          id: `cm-${Date.now()}`,
          profile_id: payload.profileId,
          club_id: payload.clubId,
          membership_role: payload.membershipRole ?? 'coordinator',
          created_at: new Date().toISOString(),
          club,
        });
      }
      return;
    }

    const updateFields: Record<string, unknown> = { role: payload.role };
    if (payload.isActive !== undefined) {
      updateFields.is_active = payload.isActive;
    }

    const { error: roleErr } = await supabase
      .from('profiles')
      .update(updateFields)
      .eq('id', payload.profileId);
    if (roleErr) throw roleErr;

    if (payload.role === 'club_member' && payload.clubId) {
      const { error: delErr } = await supabase
        .from('club_members')
        .delete()
        .eq('profile_id', payload.profileId);
      if (delErr) throw delErr;

      const { error: insErr } = await supabase.from('club_members').insert({
        profile_id: payload.profileId,
        club_id: payload.clubId,
        membership_role: payload.membershipRole ?? 'coordinator',
      });
      if (insErr) throw insErr;
    } else if (payload.role !== 'club_member') {
      await supabase.from('club_members').delete().eq('profile_id', payload.profileId);
    }
  },
};
