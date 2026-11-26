-- =============================================================================
-- Campus Connect (INT335 P17) - Secure Role Assignment Template
-- Execute in Supabase SQL Editor AFTER creating accounts in Auth -> Users
-- =============================================================================
-- SECURITY POLICY:
-- Public signup (/register) ALWAYS assigns the 'student' role.
-- Use this script (or an existing Admin account in the Admin Dashboard) to
-- assign the first Admin and link Club Members to their respective clubs.
-- =============================================================================

-- 1. Promote an existing user to ADMIN (replace email with your real admin email)
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin.test@campusconnect.example';

-- 2. Promote an existing user to CLUB MEMBER and assign them to a Club
UPDATE public.profiles
SET role = 'club_member'
WHERE email = 'club.test@campusconnect.example';

INSERT INTO public.club_members (profile_id, club_id, membership_role)
SELECT p.id, c.id, 'president'
FROM public.profiles p
CROSS JOIN public.clubs c
WHERE p.email = 'club.test@campusconnect.example'
  AND c.slug = 'coding-club'
ON CONFLICT (profile_id, club_id) DO NOTHING;

-- 3. Verify assigned roles and club memberships
SELECT p.full_name, p.email, p.role, c.club_name, cm.membership_role
FROM public.profiles p
LEFT JOIN public.club_members cm ON cm.profile_id = p.id
LEFT JOIN public.clubs c ON c.id = cm.club_id
ORDER BY p.created_at DESC;
