import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Flag,
  FolderKanban,
  LayoutDashboard,
  Megaphone,
  Plus,
  Settings,
  Star,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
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
  Club,
  ClubMembership,
  EventReport,
  Profile,
  ReportStatus,
  UserRole,
} from '../../types/database';
import { PRIORITY_META, formatEventDate, formatRelativeDateTime } from '../../utils/formatters';
import { toLocalDateISO } from '../../utils/validation';

type AdminTab =
  | 'overview'
  | 'approvals'
  | 'all_events'
  | 'clubs'
  | 'students'
  | 'categories'
  | 'announcements'
  | 'reports'
  | 'settings';

export function AdminDashboardPage() {
  const { profile, isConfigured, offlinePreview } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [profiles, setProfiles] = useState<
    Array<Profile & { club_memberships?: ClubMembership[] }>
  >([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [reports, setReports] = useState<EventReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Reject Modal state
  const [rejectTarget, setRejectTarget] = useState<CampusEvent | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteEventTarget, setDeleteEventTarget] = useState<CampusEvent | null>(null);

  // Add Club state
  const [newClubName, setNewClubName] = useState('');
  const [newClubEmail, setNewClubEmail] = useState('');
  const [newClubFocus, setNewClubFocus] = useState('');
  const [newClubDesc, setNewClubDesc] = useState('');

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Sparkles');
  const [catColor, setCatColor] = useState('#2F6690');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Admin Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [annCategory, setAnnCategory] = useState('Campus Notice');
  const [annPriority, setAnnPriority] = useState<AnnouncementPriority>('important');

  // User role assignment selection
  const [selectedClubByUser, setSelectedClubByUser] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ev, cl, ca, pr, an, rp] = await Promise.all([
        campusService.getAllEventsForAdmin(),
        campusService.getClubs(),
        campusService.getCategoriesWithCounts(),
        campusService.getAllProfilesForAdmin(),
        campusService.getAllAnnouncementsForAdmin(),
        campusService.getReportsForAdmin(),
      ]);
      setEvents(ev);
      setClubs(cl);
      setCategories(ca);
      setProfiles(pr);
      setAnnouncements(an);
      setReports(rp);
    } catch (err) {
      showToast({
        title: 'Admin load error',
        description: err instanceof Error ? err.message : 'Check admin permissions.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleApprove = async (ev: CampusEvent) => {
    if (!profile) return;
    try {
      await campusService.reviewEvent(ev.id, 'approved', profile.id);
      showToast({ title: 'Event Approved & Published', variant: 'success' });
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Approval failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleRejectConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !rejectTarget) return;
    if (!rejectReason.trim()) {
      showToast({ title: 'Please provide a rejection reason.', variant: 'warning' });
      return;
    }
    try {
      await campusService.reviewEvent(rejectTarget.id, 'rejected', profile.id, rejectReason);
      showToast({ title: 'Event Rejected', variant: 'info' });
      setRejectTarget(null);
      setRejectReason('');
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Rejection failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteEventTarget) return;
    try {
      await campusService.deleteEvent(deleteEventTarget.id);
      showToast({ title: 'Event removed from platform', variant: 'info' });
      setDeleteEventTarget(null);
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClubName.trim() || !newClubEmail.trim() || !newClubDesc.trim()) {
      showToast({ title: 'Complete all required club fields.', variant: 'warning' });
      return;
    }
    try {
      await campusService.createClub({
        club_name: newClubName,
        contact_email: newClubEmail,
        category_focus: newClubFocus,
        description: newClubDesc,
      });
      showToast({ title: 'Club created', variant: 'success' });
      setNewClubName('');
      setNewClubEmail('');
      setNewClubFocus('');
      setNewClubDesc('');
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Failed to create club',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !catDesc.trim()) {
      showToast({ title: 'Category name and description are required.', variant: 'warning' });
      return;
    }
    try {
      await campusService.saveCategory({
        id: editingCatId ?? undefined,
        name: catName,
        description: catDesc,
        icon: catIcon,
        color: catColor,
      });
      showToast({
        title: editingCatId ? 'Category updated' : 'Category added',
        variant: 'success',
      });
      setEditingCatId(null);
      setCatName('');
      setCatDesc('');
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Failed to save category',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handlePublishAdminAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (!annTitle.trim() || !annDesc.trim()) {
      showToast({ title: 'Title and description are required.', variant: 'warning' });
      return;
    }
    try {
      await campusService.createAnnouncement({
        title: annTitle,
        description: annDesc,
        category: annCategory,
        priority: annPriority,
        club_id: null,
        event_id: null,
        created_by: profile.id,
        status: 'published',
      });
      showToast({ title: 'Campus announcement published', variant: 'success' });
      setAnnTitle('');
      setAnnDesc('');
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Announcement failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleRoleUpdate = async (userId: string, role: UserRole) => {
    const clubId =
      selectedClubByUser[userId] ||
      profiles.find((p) => p.id === userId)?.club_memberships?.[0]?.club_id ||
      clubs[0]?.id;

    if (role === 'club_member' && !clubId) {
      showToast({ title: 'Create or select a club first.', variant: 'warning' });
      return;
    }

    try {
      await campusService.assignUserRoleAndClub({
        profileId: userId,
        role,
        clubId: role === 'club_member' ? clubId : null,
      });
      showToast({ title: 'User role updated', variant: 'success' });
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Role update failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const todayIso = toLocalDateISO(new Date());
  const pendingEvents = events.filter((e) => e.status === 'pending_approval');
  const upcomingEventsCount = events.filter(
    (e) => e.status === 'approved' && e.event_date >= todayIso
  ).length;
  const studentsCount = profiles.filter((p) => p.role === 'student').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'approvals',
      label: 'Event Approvals',
      icon: ClipboardCheck,
      badge: pendingEvents.length,
    },
    { id: 'all_events', label: 'All Events', icon: Calendar },
    { id: 'clubs', label: 'Clubs', icon: Building2 },
    { id: 'students', label: 'Students & Users', icon: Users },
    { id: 'categories', label: 'Categories', icon: FolderKanban },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'Reports', icon: Flag, badge: openReportsCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <span className="rounded-full bg-[#17365D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F2A541]">
                Admin Control Center
              </span>
              <h2 className="font-display mt-2 text-base font-bold text-[#10243E]">
                {profile?.full_name}
              </h2>
              <p className="text-xs text-slate-500">{profile?.email}</p>
            </div>

            <nav className="mt-3 space-y-1" aria-label="Admin Dashboard Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-[#17365D] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? 'text-[#F2A541]' : 'text-slate-500'}`} />
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? 'bg-[#F2A541] text-[#10243E]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading platform administration data...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#10243E]">
                      Platform Overview
                    </h1>
                    <p className="text-sm text-slate-600">
                      Real-time metrics across campus events, clubs, student accounts, and moderation queues.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                      { label: 'Total Events', value: events.length, color: 'text-[#17365D]' },
                      { label: 'Upcoming Events', value: upcomingEventsCount, color: 'text-emerald-700' },
                      { label: 'Pending Approval', value: pendingEvents.length, color: 'text-amber-700' },
                      { label: 'Registered Clubs', value: clubs.length, color: 'text-[#2F6690]' },
                      { label: 'Total Students', value: studentsCount, color: 'text-[#10243E]' },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {stat.label}
                        </p>
                        <p className={`font-display mt-2 text-2xl font-bold ${stat.color}`}>
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Events by Category breakdown */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-lg font-bold text-[#10243E]">
                      Published Events by Category
                    </h2>
                    <div className="mt-4 space-y-3">
                      {categories.map((cat) => {
                        const count = cat.event_count ?? 0;
                        const max = Math.max(...categories.map((c) => c.event_count ?? 0), 1);
                        const pct = Math.round((count / max) * 100);
                        return (
                          <div key={cat.id}>
                            <div className="flex justify-between text-xs font-semibold text-slate-700">
                              <span>{cat.name}</span>
                              <span>{count}</span>
                            </div>
                            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: cat.color || '#2F6690',
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'approvals' && (
                <div className="space-y-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#10243E]">
                      Pending Event Approvals ({pendingEvents.length})
                    </h1>
                    <p className="text-sm text-slate-600">
                      Review event submissions carefully before publishing them to students.
                    </p>
                  </div>

                  {pendingEvents.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-600">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                      <p className="mt-3 font-semibold text-[#10243E]">
                        All caught up! No pending submissions.
                      </p>
                    </div>
                  ) : (
                    pendingEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row">
                          <img
                            src={ev.poster_url}
                            alt={ev.title}
                            className="h-36 w-full rounded-xl object-cover sm:w-52"
                          />
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge status={ev.status} />
                              <span className="text-xs font-semibold text-[#2F6690]">
                                {ev.club?.club_name}
                              </span>
                              <span className="text-xs text-slate-500">
                                · {ev.category?.name}
                              </span>
                            </div>
                            <h2 className="font-display mt-2 text-lg font-bold text-[#10243E]">
                              {ev.title}
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">{ev.short_description}</p>
                            <p className="mt-2 text-xs text-slate-500">
                              Date: {formatEventDate(ev.event_date)} · Venue: {ev.venue} · Contact:{' '}
                              {ev.contact_person} ({ev.contact_email})
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2.5">
                              <button
                                type="button"
                                onClick={() => void handleApprove(ev)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-4 w-4" /> Approve & Publish
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectTarget(ev);
                                  setRejectReason('');
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                <XCircle className="h-4 w-4" /> Reject with Reason
                              </button>
                              <Link
                                to={`/events/${ev.id}`}
                                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Preview Details
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'all_events' && (
                <div className="space-y-4">
                  <h1 className="font-display text-2xl font-bold text-[#10243E]">
                    All Platform Events ({events.length})
                  </h1>
                  <div className="space-y-3">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={ev.status} />
                            <span className="text-xs font-semibold text-[#2F6690]">
                              {ev.club?.club_name}
                            </span>
                            {ev.is_featured && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#F2A541]/20 px-2 py-0.5 text-[11px] font-bold text-[#10243E]">
                                <Star className="h-3 w-3 fill-[#F2A541] text-[#F2A541]" /> Featured
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/events/${ev.id}`}
                            className="font-display mt-1 block font-bold text-[#10243E] hover:underline"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {formatEventDate(ev.event_date)} · {ev.venue}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await campusService.toggleFeaturedEvent(ev.id, !ev.is_featured);
                              await loadAll();
                            }}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#17365D] hover:bg-slate-50"
                          >
                            {ev.is_featured ? 'Unfeature' : 'Feature'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteEventTarget(ev)}
                            className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'clubs' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h1 className="font-display text-xl font-bold text-[#10243E]">
                      Register New Club
                    </h1>
                    <form onSubmit={handleCreateClub} className="mt-4 grid gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={newClubName}
                        onChange={(e) => setNewClubName(e.target.value)}
                        placeholder="Club Name *"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="email"
                        required
                        value={newClubEmail}
                        onChange={(e) => setNewClubEmail(e.target.value)}
                        placeholder="Club Contact Email *"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        value={newClubFocus}
                        onChange={(e) => setNewClubFocus(e.target.value)}
                        placeholder="Focus Category (e.g., Technical Events)"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={newClubDesc}
                        onChange={(e) => setNewClubDesc(e.target.value)}
                        placeholder="Short club description *"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <div className="sm:col-span-2">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
                        >
                          <Plus className="h-4 w-4" /> Add Club
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {clubs.map((club) => (
                      <div
                        key={club.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <h3 className="font-display text-base font-bold text-[#10243E]">
                          {club.club_name}
                        </h3>
                        <p className="text-xs font-medium text-[#2F6690]">{club.contact_email}</p>
                        <p className="mt-2 text-sm text-slate-600">{club.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'students' && (
                <div className="space-y-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#10243E]">
                      Users, Roles & Club Assignments ({profiles.length})
                    </h1>
                    <p className="text-sm text-slate-600">
                      Only authorized administrators can assign Club Member or Admin roles.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {profiles.map((user) => {
                      const assignedClubId =
                        selectedClubByUser[user.id] ??
                        user.club_memberships?.[0]?.club_id ??
                        clubs[0]?.id ??
                        '';

                      return (
                        <div
                          key={user.id}
                          className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="font-bold text-[#10243E]">{user.full_name}</p>
                            <p className="text-xs text-slate-500">
                              {user.email}
                              {user.department ? ` · ${user.department}` : ''}
                            </p>
                            {user.club_memberships?.[0]?.club && (
                              <p className="mt-1 text-xs font-semibold text-[#2F6690]">
                                Club: {user.club_memberships[0].club.club_name}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Assign club for ${user.full_name}`}
                              value={assignedClubId}
                              onChange={(e) =>
                                setSelectedClubByUser((prev) => ({
                                  ...prev,
                                  [user.id]: e.target.value,
                                }))
                              }
                              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
                            >
                              {clubs.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.club_name}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Role for ${user.full_name}`}
                              value={user.role}
                              onChange={(e) =>
                                void handleRoleUpdate(user.id, e.target.value as UserRole)
                              }
                              className="rounded-xl border border-slate-200 bg-[#F5F7FA] px-3 py-1.5 text-xs font-semibold text-[#17365D]"
                            >
                              <option value="student">Student</option>
                              <option value="club_member">Club Member</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h1 className="font-display text-xl font-bold text-[#10243E]">
                      {editingCatId ? 'Modify Category' : 'Add Event Category'}
                    </h1>
                    <form onSubmit={handleSaveCategory} className="mt-4 grid gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="Category Name *"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <div className="flex gap-2">
                        <select
                          value={catIcon}
                          onChange={(e) => setCatIcon(e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                        >
                          {['Cpu', 'Music', 'Trophy', 'Wrench', 'Mic', 'Award', 'Sparkles', 'Users', 'Rocket', 'Calendar'].map(
                            (ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            )
                          )}
                        </select>
                        <input
                          type="color"
                          aria-label="Category color"
                          value={catColor}
                          onChange={(e) => setCatColor(e.target.value)}
                          className="h-10 w-14 rounded-xl border border-slate-200 p-1"
                        />
                      </div>
                      <input
                        type="text"
                        required
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        placeholder="Category description *"
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-2"
                      />
                      <div className="flex gap-2 sm:col-span-2">
                        <button
                          type="submit"
                          className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
                        >
                          {editingCatId ? 'Update Category' : 'Create Category'}
                        </button>
                        {editingCatId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(null);
                              setCatName('');
                              setCatDesc('');
                            }}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            <h3 className="font-bold text-[#10243E]">{cat.name}</h3>
                            <span className="text-xs text-slate-500">
                              ({cat.event_count ?? 0})
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600">{cat.description}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setCatName(cat.name);
                              setCatDesc(cat.description);
                              setCatIcon(cat.icon);
                              setCatColor(cat.color);
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#17365D]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await campusService.deleteCategory(cat.id);
                                showToast({ title: 'Category deleted', variant: 'info' });
                                await loadAll();
                              } catch (err) {
                                showToast({
                                  title: 'Cannot delete category',
                                  description:
                                    err instanceof Error ? err.message : 'Category in use.',
                                  variant: 'error',
                                });
                              }
                            }}
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            aria-label={`Delete ${cat.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'announcements' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h1 className="font-display text-xl font-bold text-[#10243E]">
                      Publish General Campus Announcement
                    </h1>
                    <form onSubmit={handlePublishAdminAnnouncement} className="mt-4 space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          placeholder="Announcement Title *"
                          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={annCategory}
                            onChange={(e) => setAnnCategory(e.target.value)}
                            placeholder="Category"
                            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                          />
                          <select
                            value={annPriority}
                            onChange={(e) =>
                              setAnnPriority(e.target.value as AnnouncementPriority)
                            }
                            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                          >
                            <option value="normal">Normal</option>
                            <option value="important">Important</option>
                            <option value="urgent">Urgent</option>
                          </select>
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        required
                        value={annDesc}
                        onChange={(e) => setAnnDesc(e.target.value)}
                        placeholder="Announcement message *"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#17365D] px-5 py-2.5 text-sm font-semibold text-white"
                      >
                        Publish Immediately
                      </button>
                    </form>
                  </div>

                  <div className="space-y-3">
                    {announcements.map((a) => {
                      const meta = PRIORITY_META[a.priority];
                      return (
                        <div
                          key={a.id}
                          className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                                {a.status}
                              </span>
                              <span className="text-xs text-slate-500">
                                {formatRelativeDateTime(a.created_at)}
                              </span>
                            </div>
                            <h3 className="mt-1.5 font-bold text-[#10243E]">{a.title}</h3>
                            <p className="mt-1 text-sm text-slate-600">{a.description}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            {a.status !== 'published' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await campusService.updateAnnouncementStatus(a.id, 'published');
                                  showToast({ title: 'Announcement published', variant: 'success' });
                                  await loadAll();
                                }}
                                className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Publish
                              </button>
                            )}
                            {a.status === 'published' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await campusService.updateAnnouncementStatus(a.id, 'archived');
                                  await loadAll();
                                }}
                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                              >
                                Archive
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await campusService.deleteAnnouncement(a.id);
                                await loadAll();
                              }}
                              className="rounded-xl border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                              aria-label="Delete announcement"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'reports' && (
                <div className="space-y-4">
                  <h1 className="font-display text-2xl font-bold text-[#10243E]">
                    Reported Events ({reports.length})
                  </h1>
                  {reports.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-600">
                      No event reports submitted.
                    </div>
                  ) : (
                    reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">
                            <AlertTriangle className="h-3.5 w-3.5" /> {rep.reason}
                          </span>
                          <select
                            value={rep.status}
                            onChange={async (e) => {
                              await campusService.updateReportStatus(
                                rep.id,
                                e.target.value as ReportStatus
                              );
                              await loadAll();
                            }}
                            className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold capitalize"
                          >
                            <option value="open">open</option>
                            <option value="reviewed">reviewed</option>
                            <option value="resolved">resolved</option>
                            <option value="dismissed">dismissed</option>
                          </select>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-[#10243E]">
                          Event: {rep.event?.title ?? rep.event_id}
                        </p>
                        {rep.details && (
                          <p className="mt-1 text-sm text-slate-600">{rep.details}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h1 className="font-display text-xl font-bold text-[#10243E]">
                    Platform Security & Environment Settings
                  </h1>
                  <div className="mt-4 space-y-3 text-sm text-slate-700">
                    <p>
                      <strong>Connection Status:</strong>{' '}
                      {isConfigured
                        ? 'Connected to live Supabase project'
                        : offlinePreview
                          ? 'Offline Preview Mode (Browser Memory)'
                          : 'Not configured'}
                    </p>
                    <p>
                      <strong>RLS Enforcement:</strong> Student, Club Member, and Admin policies are
                      defined in <code className="font-mono text-xs">supabase/02_rls.sql</code>.
                    </p>
                    <p>
                      <strong>Public Registration Policy:</strong> New signups are restricted to{' '}
                      <code className="font-mono text-xs">student</code> via database trigger{' '}
                      <code className="font-mono text-xs">handle_new_user()</code>.
                    </p>
                    <Link
                      to="/setup"
                      className="mt-3 inline-block rounded-xl bg-[#17365D] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Open Supabase Setup & Diagnostics
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRejectConfirm}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-bold text-[#10243E]">
              Reject Event Submission
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Provide a clear reason so the club coordinator can fix and resubmit &ldquo;
              {rejectTarget.title}&rdquo;.
            </p>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Missing venue confirmation or invalid registration link..."
              className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteEventTarget)}
        title="Remove Event?"
        description={`Permanently remove "${deleteEventTarget?.title ?? ''}" from Campus Connect?`}
        confirmLabel="Remove Event"
        destructive
        onConfirm={() => void handleDeleteEvent()}
        onCancel={() => setDeleteEventTarget(null)}
      />
    </div>
  );
}
