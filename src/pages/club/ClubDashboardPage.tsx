import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Trash2,
  UserCircle,
  XCircle,
} from 'lucide-react';
import { EventForm } from '../../components/events/EventForm';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { campusService } from '../../services/campusService';
import type {
  Announcement,
  AnnouncementPriority,
  CampusEvent,
  Category,
  EventFormInput,
} from '../../types/database';
import { PRIORITY_META, formatEventDate, formatRelativeDateTime } from '../../utils/formatters';

type ClubTab = 'overview' | 'my_events' | 'create_event' | 'announcements' | 'profile';

export function ClubDashboardPage() {
  const { profile, clubMemberships, activeClubId, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ClubTab>('overview');
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CampusEvent | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [annCategory, setAnnCategory] = useState('Venue Changed');
  const [annPriority, setAnnPriority] = useState<AnnouncementPriority>('important');
  const [annEventId, setAnnEventId] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);

  const activeClub = clubMemberships[0]?.club ?? null;

  const loadData = useCallback(async () => {
    if (!activeClubId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [evData, catData, annData] = await Promise.all([
        campusService.getClubEvents(activeClubId),
        campusService.getCategoriesWithCounts(),
        campusService.getClubAnnouncements(activeClubId),
      ]);
      setEvents(evData);
      setCategories(catData);
      setAnnouncements(annData);
    } catch (err) {
      showToast({
        title: 'Failed to load club workspace',
        description: err instanceof Error ? err.message : 'Please refresh.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [activeClubId, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveOrSubmitEvent = async (
    payload: EventFormInput,
    mode: 'draft' | 'pending_approval'
  ) => {
    if (!activeClubId || !profile) return;
    try {
      if (editingEvent) {
        await campusService.updateEvent(editingEvent.id, payload, mode);
        showToast({
          title:
            mode === 'pending_approval'
              ? 'Event resubmitted for approval'
              : 'Draft updated',
          variant: 'success',
        });
      } else {
        await campusService.createEvent(activeClubId, profile.id, payload, mode);
        showToast({
          title:
            mode === 'pending_approval'
              ? 'Submitted for Admin Approval'
              : 'Event saved as draft',
          description:
            mode === 'pending_approval'
              ? 'An administrator will review your event before student publishing.'
              : 'You can edit and submit it anytime from My Events.',
          variant: 'success',
        });
      }
      setEditingEvent(null);
      setActiveTab('my_events');
      await loadData();
    } catch (err) {
      showToast({
        title: 'Event save failed',
        description: err instanceof Error ? err.message : 'Check your input and permissions.',
        variant: 'error',
      });
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await campusService.deleteEvent(deleteTarget.id);
      showToast({ title: 'Event deleted', variant: 'info' });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicate = async (ev: CampusEvent) => {
    if (!profile) return;
    try {
      await campusService.duplicateEventAsDraft(ev, profile.id);
      showToast({
        title: 'Duplicated as draft',
        description: 'You can customize the new draft in My Events.',
        variant: 'success',
      });
      await loadData();
    } catch (err) {
      showToast({
        title: 'Duplicate failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !activeClubId) return;
    if (annTitle.trim().length < 3 || annDesc.trim().length < 5) {
      showToast({
        title: 'Incomplete announcement',
        description: 'Title and description are required.',
        variant: 'warning',
      });
      return;
    }
    setPostingAnn(true);
    try {
      // Club announcements enter 'pending' subject to admin approval policy (Section 12)
      await campusService.createAnnouncement({
        title: annTitle,
        description: annDesc,
        category: annCategory,
        priority: annPriority,
        event_id: annEventId || null,
        club_id: activeClubId,
        created_by: profile.id,
        status: 'pending',
      });
      showToast({
        title: 'Announcement submitted for review',
        description: 'Administrators approve club announcements before campus-wide publication.',
        variant: 'success',
      });
      setAnnTitle('');
      setAnnDesc('');
      setAnnEventId('');
      await loadData();
    } catch (err) {
      showToast({
        title: 'Failed to submit announcement',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setPostingAnn(false);
    }
  };

  if (!activeClubId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Building2 className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="font-display mt-4 text-2xl font-bold text-[#10243E]">
          No Club Assigned Yet
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account has the Club Member role, but an administrator has not linked you to a club
          record in <code className="font-mono text-xs">club_members</code> yet.
        </p>
      </div>
    );
  }

  const totalCreated = events.length;
  const publishedCount = events.filter(
    (e) => e.status === 'approved' || e.status === 'completed'
  ).length;
  const pendingCount = events.filter((e) => e.status === 'pending_approval').length;
  const rejectedCount = events.filter((e) => e.status === 'rejected').length;

  const sidebarItems: Array<{ id: ClubTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my_events', label: 'My Events', icon: ListChecks },
    { id: 'create_event', label: editingEvent ? 'Edit Event' : 'Create Event', icon: CalendarPlus },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#2F6690]">
                Club Portal
              </p>
              <h2 className="font-display mt-1 text-base font-bold text-[#10243E]">
                {activeClub?.club_name ?? 'Club Workspace'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{profile?.full_name}</p>
            </div>

            <nav className="mt-3 space-y-1" aria-label="Club Dashboard Sidebar">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'create_event' && activeTab !== 'create_event') {
                        setEditingEvent(null);
                      }
                      setActiveTab(item.id);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-[#17365D] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#F2A541]' : 'text-slate-500'}`} />
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#10243E]">
                    Club Overview
                  </h1>
                  <p className="text-sm text-slate-600">
                    Track submissions, approval status, and manage events for {activeClub?.club_name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEvent(null);
                    setActiveTab('create_event');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#17365D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
                >
                  <CalendarPlus className="h-4 w-4 text-[#F2A541]" />
                  Create Event
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Total Events Created
                  </p>
                  <p className="font-display mt-2 text-3xl font-bold text-[#17365D]">
                    {totalCreated}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Published Events
                    </p>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="font-display mt-2 text-3xl font-bold text-emerald-700">
                    {publishedCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Pending Approval
                    </p>
                    <Clock className="h-4 w-4 text-amber-600" />
                  </div>
                  <p className="font-display mt-2 text-3xl font-bold text-amber-700">
                    {pendingCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Rejected Events
                    </p>
                    <XCircle className="h-4 w-4 text-red-600" />
                  </div>
                  <p className="font-display mt-2 text-3xl font-bold text-red-700">
                    {rejectedCount}
                  </p>
                </div>
              </div>

              {/* Recent Club Events */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#10243E]">
                    Recent Club Events
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('my_events')}
                    className="text-sm font-semibold text-[#2F6690] hover:underline"
                  >
                    Manage all →
                  </button>
                </div>
                {loading ? (
                  <p className="mt-4 text-sm text-slate-500">Loading...</p>
                ) : events.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No events created yet. Click Create Event to publish your first club activity.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {events.slice(0, 5).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="font-semibold text-[#10243E]">{ev.title}</p>
                          <p className="text-xs text-slate-500">
                            {formatEventDate(ev.event_date)} · {ev.venue}
                          </p>
                        </div>
                        <StatusBadge status={ev.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'my_events' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#10243E]">My Events</h1>
                  <p className="text-sm text-slate-600">
                    Manage your club&apos;s drafts, pending submissions, and approved events.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEvent(null);
                    setActiveTab('create_event');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#17365D] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <CalendarPlus className="h-4 w-4" /> New Event
                </button>
              </div>

              {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-600">
                  Your club hasn&apos;t created any events yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={ev.poster_url}
                          alt={ev.title}
                          className="h-20 w-28 shrink-0 rounded-xl object-cover bg-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={ev.status} />
                            {ev.category && (
                              <span className="text-xs font-semibold text-[#2F6690]">
                                {ev.category.name}
                              </span>
                            )}
                          </div>
                          <h3 className="font-display mt-1 text-base font-bold text-[#10243E]">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Event: {formatEventDate(ev.event_date)} · Created:{' '}
                            {formatRelativeDateTime(ev.created_at)}
                          </p>
                          {ev.status === 'rejected' && ev.rejection_reason && (
                            <p className="mt-1.5 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                              Rejection reason: {ev.rejection_reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/events/${ev.id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(ev);
                            setActiveTab('create_event');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#17365D] hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(ev)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Copy className="h-3.5 w-3.5" /> Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(ev)}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'create_event' && (
            <EventForm
              clubId={activeClubId}
              categories={categories}
              initialEvent={editingEvent}
              onSubmitEvent={handleSaveOrSubmitEvent}
              onCancel={
                editingEvent
                  ? () => {
                      setEditingEvent(null);
                      setActiveTab('my_events');
                    }
                  : undefined
              }
            />
          )}

          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h1 className="font-display text-xl font-bold text-[#10243E]">
                  Post Event Announcement
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Club announcements require administrator approval before appearing on the public feed.
                </p>

                <form onSubmit={handleCreateAnnouncement} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="e.g., Venue shifted to Block 34 Room 201"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Related Club Event
                      </label>
                      <select
                        value={annEventId}
                        onChange={(e) => setAnnEventId(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      >
                        <option value="">General club update</option>
                        {events.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Announcement Category
                      </label>
                      <select
                        value={annCategory}
                        onChange={(e) => setAnnCategory(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      >
                        <option value="Venue Changed">Venue Changed</option>
                        <option value="Event Postponed">Event Postponed</option>
                        <option value="Event Cancelled">Event Cancelled</option>
                        <option value="Deadline Extended">Deadline Extended</option>
                        <option value="Important Instructions">Important Instructions</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-600">
                        Priority
                      </label>
                      <select
                        value={annPriority}
                        onChange={(e) => setAnnPriority(e.target.value as AnnouncementPriority)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                      >
                        <option value="normal">Normal</option>
                        <option value="important">Important</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={annDesc}
                      onChange={(e) => setAnnDesc(e.target.value)}
                      placeholder="Clear details for participating students..."
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={postingAnn}
                    className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10243E]"
                  >
                    {postingAnn ? 'Submitting...' : 'Submit Announcement'}
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-[#10243E]">
                  Your Club Announcements ({announcements.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {announcements.map((a) => {
                    const meta = PRIORITY_META[a.priority];
                    return (
                      <div key={a.id} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                              Status: {a.status}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500">
                            {formatRelativeDateTime(a.created_at)}
                          </span>
                        </div>
                        <h3 className="mt-2 font-bold text-[#10243E]">{a.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{a.description}</p>
                      </div>
                    );
                  })}
                  {announcements.length === 0 && (
                    <p className="text-sm text-slate-500">No club announcements submitted yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h1 className="font-display text-xl font-bold text-[#10243E]">
                Coordinator & Club Profile
              </h1>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-semibold uppercase text-slate-500">Coordinator Name</dt>
                  <dd className="mt-1 font-semibold text-[#10243E]">{profile?.full_name}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-semibold uppercase text-slate-500">Email</dt>
                  <dd className="mt-1 font-semibold text-[#10243E]">{profile?.email}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-semibold uppercase text-slate-500">Assigned Club</dt>
                  <dd className="mt-1 font-semibold text-[#10243E]">
                    {activeClub?.club_name}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-semibold uppercase text-slate-500">Club Contact</dt>
                  <dd className="mt-1 font-semibold text-[#10243E]">
                    {activeClub?.contact_email}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Event?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title ?? ''}"? This cannot be undone.`}
        confirmLabel="Delete Event"
        destructive
        loading={deleting}
        onConfirm={() => void handleDeleteEvent()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
