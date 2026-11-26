-- =============================================================================
-- Campus Connect (INT335 P17) - Row Level Security (RLS) Policies
-- Execute in Supabase SQL Editor (Step 2 of 4)
-- =============================================================================

-- Helper functions (SECURITY DEFINER avoids infinite recursion in RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_club_member()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'club_member'
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_club_member_of(target_club_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.club_members cm
    JOIN public.profiles p ON p.id = cm.profile_id
    WHERE cm.profile_id = auth.uid()
      AND cm.club_id = target_club_id
      AND p.role IN ('club_member', 'admin')
      AND p.is_active = TRUE
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- PROFILES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile or admins view all" ON public.profiles;
CREATE POLICY "Users can view own profile or admins view all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own non-privileged profile fields" ON public.profiles;
CREATE POLICY "Users can update own non-privileged profile fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- -----------------------------------------------------------------------------
-- CLUBS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view verified clubs" ON public.clubs;
CREATE POLICY "Public can view verified clubs"
  ON public.clubs FOR SELECT
  USING (is_verified = TRUE OR public.is_admin() OR public.is_club_member_of(id));

DROP POLICY IF EXISTS "Admins can manage clubs" ON public.clubs;
CREATE POLICY "Admins can manage clubs"
  ON public.clubs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- CLUB_MEMBERS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Members view own memberships and admins view all" ON public.club_members;
CREATE POLICY "Members view own memberships and admins view all"
  ON public.club_members FOR SELECT
  USING (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage club memberships" ON public.club_members;
CREATE POLICY "Admins can manage club memberships"
  ON public.club_members FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- CATEGORIES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read categories" ON public.categories;
CREATE POLICY "Anyone can read categories"
  ON public.categories FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- EVENTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public views published events; clubs view own; admins view all" ON public.events;
CREATE POLICY "Public views published events; clubs view own; admins view all"
  ON public.events FOR SELECT
  USING (
    status IN ('approved', 'completed')
    OR public.is_admin()
    OR public.is_club_member_of(club_id)
  );

DROP POLICY IF EXISTS "Club members insert events for own club as draft or pending" ON public.events;
CREATE POLICY "Club members insert events for own club as draft or pending"
  ON public.events FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_club_member_of(club_id)
      AND status IN ('draft', 'pending_approval')
      AND is_featured = FALSE
    )
  );

DROP POLICY IF EXISTS "Club members update own club events without self-approving" ON public.events;
CREATE POLICY "Club members update own club events without self-approving"
  ON public.events FOR UPDATE
  USING (
    public.is_admin()
    OR public.is_club_member_of(club_id)
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_club_member_of(club_id)
      AND status IN ('draft', 'pending_approval', 'completed')
      AND is_featured = FALSE
    )
  );

DROP POLICY IF EXISTS "Club members delete own club events; admins delete any" ON public.events;
CREATE POLICY "Club members delete own club events; admins delete any"
  ON public.events FOR DELETE
  USING (
    public.is_admin()
    OR public.is_club_member_of(club_id)
  );

-- -----------------------------------------------------------------------------
-- ANNOUNCEMENTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public views published announcements; clubs view own; admins view all" ON public.announcements;
CREATE POLICY "Public views published announcements; clubs view own; admins view all"
  ON public.announcements FOR SELECT
  USING (
    status = 'published'
    OR public.is_admin()
    OR (club_id IS NOT NULL AND public.is_club_member_of(club_id))
  );

DROP POLICY IF EXISTS "Club members insert pending club announcements; admins insert any" ON public.announcements;
CREATE POLICY "Club members insert pending club announcements; admins insert any"
  ON public.announcements FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      club_id IS NOT NULL
      AND public.is_club_member_of(club_id)
      AND status = 'pending'
      AND (
        event_id IS NULL
        OR EXISTS (
          SELECT 1 FROM public.events e
          WHERE e.id = event_id AND e.club_id = announcements.club_id
        )
      )
    )
  );

DROP POLICY IF EXISTS "Admins manage all announcements; clubs edit own pending" ON public.announcements;
CREATE POLICY "Admins manage all announcements; clubs edit own pending"
  ON public.announcements FOR UPDATE
  USING (
    public.is_admin()
    OR (club_id IS NOT NULL AND public.is_club_member_of(club_id) AND status = 'pending')
  )
  WITH CHECK (
    public.is_admin()
    OR (club_id IS NOT NULL AND public.is_club_member_of(club_id) AND status = 'pending')
  );

DROP POLICY IF EXISTS "Admins delete announcements; clubs delete own" ON public.announcements;
CREATE POLICY "Admins delete announcements; clubs delete own"
  ON public.announcements FOR DELETE
  USING (
    public.is_admin()
    OR (club_id IS NOT NULL AND public.is_club_member_of(club_id))
  );

-- -----------------------------------------------------------------------------
-- BOOKMARKS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Students read own bookmarks" ON public.bookmarks;
CREATE POLICY "Students read own bookmarks"
  ON public.bookmarks FOR SELECT
  USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Students insert own bookmarks for published events" ON public.bookmarks;
CREATE POLICY "Students insert own bookmarks for published events"
  ON public.bookmarks FOR INSERT
  WITH CHECK (
    student_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id AND e.status IN ('approved', 'completed')
    )
  );

DROP POLICY IF EXISTS "Students delete own bookmarks" ON public.bookmarks;
CREATE POLICY "Students delete own bookmarks"
  ON public.bookmarks FOR DELETE
  USING (student_id = auth.uid());

-- -----------------------------------------------------------------------------
-- REPORTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Reporters view own reports; admins view all" ON public.reports;
CREATE POLICY "Reporters view own reports; admins view all"
  ON public.reports FOR SELECT
  USING (reporter_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can report published events" ON public.reports;
CREATE POLICY "Authenticated users can report published events"
  ON public.reports FOR INSERT
  WITH CHECK (
    reporter_id = auth.uid()
    AND status = 'open'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id AND e.status IN ('approved', 'completed')
    )
  );

DROP POLICY IF EXISTS "Admins manage reports" ON public.reports;
CREATE POLICY "Admins manage reports"
  ON public.reports FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
