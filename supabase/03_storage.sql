-- =============================================================================
-- Campus Connect (INT335 P17) - Supabase Storage Setup
-- Execute in Supabase SQL Editor (Step 3 of 4)
-- =============================================================================

-- Create public bucket for event posters (5 MB limit, image MIME types only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-posters',
  'event-posters',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for event posters
DROP POLICY IF EXISTS "Public read access for event posters" ON storage.objects;
CREATE POLICY "Public read access for event posters"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-posters');

-- Authenticated club members and admins can upload posters
-- Folder structure: posters/<club_id>/<filename>
DROP POLICY IF EXISTS "Authorized club members and admins can upload posters" ON storage.objects;
CREATE POLICY "Authorized club members and admins can upload posters"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'event-posters'
    AND auth.role() = 'authenticated'
    AND (
      public.is_admin()
      OR (
        public.is_club_member()
        AND (storage.foldername(name))[1] = 'posters'
        AND public.is_club_member_of(((storage.foldername(name))[2])::uuid)
      )
    )
  );

-- Club members can delete/replace their own club's posters; admins can manage all
DROP POLICY IF EXISTS "Authorized club members and admins can update posters" ON storage.objects;
CREATE POLICY "Authorized club members and admins can update posters"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'event-posters'
    AND (
      public.is_admin()
      OR (
        public.is_club_member()
        AND (storage.foldername(name))[1] = 'posters'
        AND public.is_club_member_of(((storage.foldername(name))[2])::uuid)
      )
    )
  );

DROP POLICY IF EXISTS "Authorized club members and admins can delete posters" ON storage.objects;
CREATE POLICY "Authorized club members and admins can delete posters"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'event-posters'
    AND (
      public.is_admin()
      OR (
        public.is_club_member()
        AND (storage.foldername(name))[1] = 'posters'
        AND public.is_club_member_of(((storage.foldername(name))[2])::uuid)
      )
    )
  );
