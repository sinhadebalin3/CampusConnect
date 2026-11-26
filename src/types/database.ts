export type UserRole = 'student' | 'club_member' | 'admin';

export type EventStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'completed';

export type ComputedLifecycleStatus = 'upcoming' | 'ongoing' | 'completed';

export type AnnouncementPriority = 'normal' | 'important' | 'urgent';
export type AnnouncementStatus = 'pending' | 'published' | 'archived';
export type ReportStatus = 'open' | 'reviewed' | 'resolved' | 'dismissed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  student_id?: string | null;
  department?: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Club {
  id: string;
  club_name: string;
  slug: string;
  description: string;
  logo_url?: string | null;
  contact_email: string;
  category_focus?: string | null;
  is_verified: boolean;
  created_at: string;
}

export interface ClubMembership {
  id: string;
  profile_id: string;
  club_id: string;
  membership_role: 'president' | 'coordinator' | 'member';
  created_at: string;
  club?: Club;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  display_order: number;
  created_at?: string;
  event_count?: number;
}

export interface CampusEvent {
  id: string;
  club_id: string;
  category_id: string;
  created_by?: string | null;
  title: string;
  short_description: string;
  full_description: string;
  poster_url: string;
  event_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM or HH:MM:SS
  end_time: string;   // HH:MM or HH:MM:SS
  venue: string;
  registration_deadline?: string | null;
  registration_url?: string | null;
  contact_person: string;
  contact_email: string;
  instructions?: string | null;
  tags: string[];
  status: EventStatus;
  is_featured: boolean;
  rejection_reason?: string | null;
  approved_by?: string | null;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  club?: Club;
  category?: Category;
}

export interface Announcement {
  id: string;
  event_id?: string | null;
  club_id?: string | null;
  created_by?: string | null;
  title: string;
  description: string;
  category: string;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  image_url?: string | null;
  created_at: string;
  event?: Pick<CampusEvent, 'id' | 'title' | 'event_date'> | null;
  club?: Pick<Club, 'id' | 'club_name' | 'slug'> | null;
}

export interface Bookmark {
  id: string;
  student_id: string;
  event_id: string;
  created_at: string;
  event?: CampusEvent;
}

export interface EventReport {
  id: string;
  reporter_id: string;
  event_id: string;
  reason: string;
  details?: string | null;
  status: ReportStatus;
  admin_notes?: string | null;
  created_at: string;
  event?: Pick<CampusEvent, 'id' | 'title' | 'status'> | null;
  reporter?: Pick<Profile, 'id' | 'full_name' | 'email'> | null;
}

export type DateFilterPreset =
  | 'all'
  | 'today'
  | 'tomorrow'
  | 'this_week'
  | 'this_month'
  | 'custom';

export type EventSortOption = 'nearest' | 'newest' | 'oldest';

export interface EventFilters {
  search: string;
  categoryId: string; // 'all' or UUID
  datePreset: DateFilterPreset;
  customStartDate: string;
  customEndDate: string;
  clubId: string; // 'all' or UUID
  lifecycleStatus: 'all' | ComputedLifecycleStatus;
  sortBy: EventSortOption;
}

export interface EventFormInput {
  title: string;
  category_id: string;
  poster_url: string;
  short_description: string;
  full_description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  registration_deadline: string;
  registration_url: string;
  contact_person: string;
  contact_email: string;
  instructions: string;
  tags: string; // comma-separated input
}
