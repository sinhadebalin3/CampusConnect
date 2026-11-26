-- =============================================================================
-- Campus Connect (INT335 P17) - Development Sample Seed Data
-- Execute in Supabase SQL Editor (Step 4 of 4)
-- NOTE: All events, dates, and URLs below are FICTIONAL DEVELOPMENT SAMPLES
--       created strictly for demonstrating Campus Connect. They do NOT represent
--       official university-approved events.
-- =============================================================================

-- 1. Seed the 10 Required Event Categories
INSERT INTO public.categories (name, slug, description, icon, color, display_order)
VALUES
  ('Technical Events', 'technical-events', 'Hackathons, coding sprints, robotics, cloud & AI engineering challenges.', 'Cpu', '#2563EB', 1),
  ('Cultural Events', 'cultural-events', 'Music nights, dance showcases, theatre, fine arts, and heritage celebrations.', 'Music', '#9333EA', 2),
  ('Sports Events', 'sports-events', 'Inter-hostel tournaments, athletics, cricket, basketball, and esports.', 'Trophy', '#16A34A', 3),
  ('Workshops', 'workshops', 'Hands-on skill labs, tool bootcamps, and guided practical training sessions.', 'Wrench', '#EA580C', 4),
  ('Seminars', 'seminars', 'Expert talks, research colloquiums, industry panels, and career sessions.', 'Mic', '#0284C7', 5),
  ('Competitions', 'competitions', 'Debates, quizzes, photography contests, designathons, and case challenges.', 'Award', '#D97706', 6),
  ('Festivals', 'festivals', 'Annual campus-wide fests, tech-cultural mega carnivals, and open-air nights.', 'Sparkles', '#DB2777', 7),
  ('Club Activities', 'club-activities', 'Weekly club meetups, orientation drives, jam sessions, and member socials.', 'Users', '#0D9488', 8),
  ('Entrepreneurship', 'entrepreneurship', 'Startup pitch days, founder fireside chats, ideation labs, and e-cell meets.', 'Rocket', '#4F46E5', 9),
  ('Other Events', 'other-events', 'Community drives, blood donation camps, sustainability walks, and general notices.', 'Calendar', '#475569', 10)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  display_order = EXCLUDED.display_order;

-- 2. Seed Fictional Campus Clubs
INSERT INTO public.clubs (id, club_name, slug, description, contact_email, category_focus, is_verified)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Coding & Algorithms Society (Demo)', 'coding-club', 'Fictional student developer collective hosting hackathons, DSA sprints, and open-source nights.', 'coding.demo@campusconnect.example', 'Technical Events', TRUE),
  ('11111111-1111-4111-8111-111111111102', 'Spectrum Cultural Guild (Demo)', 'spectrum-cultural', 'Fictional performing arts, music, drama, and campus festival production society.', 'culture.demo@campusconnect.example', 'Cultural Events', TRUE),
  ('11111111-1111-4111-8111-111111111103', 'Campus Athletics Council (Demo)', 'athletics-council', 'Fictional student sports body organizing inter-department leagues and fitness meets.', 'sports.demo@campusconnect.example', 'Sports Events', TRUE),
  ('11111111-1111-4111-8111-111111111104', 'AI & Data Lab Collective (Demo)', 'ai-data-lab', 'Fictional applied machine learning and research workshop community.', 'ailab.demo@campusconnect.example', 'Workshops', TRUE),
  ('11111111-1111-4111-8111-111111111105', 'VentureSpark E-Cell (Demo)', 'venturespark-ecell', 'Fictional student entrepreneurship cell hosting founder talks and pitch competitions.', 'ecell.demo@campusconnect.example', 'Entrepreneurship', TRUE),
  ('11111111-1111-4111-8111-111111111106', 'Aperture Lens Club (Demo)', 'aperture-lens', 'Fictional photography, filmmaking, and visual storytelling society.', 'aperture.demo@campusconnect.example', 'Competitions', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Illustrative Sample Events (relative to CURRENT_DATE so filters stay fresh!)
-- Note: Replace poster_url with uploaded Supabase Storage URLs once live posters are uploaded.
WITH cats AS (
  SELECT id, slug FROM public.categories
)
INSERT INTO public.events (
  id, club_id, category_id, title, short_description, full_description,
  poster_url, event_date, start_time, end_time, venue,
  registration_deadline, registration_url, contact_person, contact_email,
  instructions, tags, status, is_featured
)
VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    (SELECT id FROM cats WHERE slug = 'technical-events'),
    '[Sample] CodeSprint 24-Hour Campus Hackathon',
    'Illustrative 24-hour team coding challenge building practical solutions for student life.',
    'This fictional development sample event demonstrates a multi-track campus hackathon. Teams of 2 to 4 students collaborate on real-world campus utility prototypes across EdTech, Sustainability, and Smart Campus tracks. Mentors from senior batches conduct checkpoints at 6 PM and midnight.',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE + 2,
    '09:30',
    '18:30',
    'Block 34 Innovation Auditorium (Demo Venue)',
    CURRENT_DATE + 1,
    'https://example.com/demo-codesprint-register',
    'Aarav Sharma (Demo Lead)',
    'coding.demo@campusconnect.example',
    'Bring your student ID card, laptop, and charger. Team formation help is available at the registration desk at 9:00 AM.',
    ARRAY['hackathon', 'coding', 'sample-data'],
    'approved',
    TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    (SELECT id FROM cats WHERE slug = 'festivals'),
    '[Sample] Harmony Nights: Autumn Cultural Fest',
    'Illustrative evening showcase of acoustic bands, folk fusion, and street theatre.',
    'This fictional sample event illustrates how large cultural festivals appear on Campus Connect. Featuring student music ensembles, contemporary dance crews, and open-air food stalls, all schedule updates and stage timings are kept in one place.',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE + 5,
    '17:00',
    '21:30',
    'Central Open-Air Amphitheatre (Demo Venue)',
    CURRENT_DATE + 4,
    'https://example.com/demo-harmony-passes',
    'Meera Nair (Demo Coordinator)',
    'culture.demo@campusconnect.example',
    'Entry is free with valid university ID. Gates open 30 minutes prior to the opening performance.',
    ARRAY['cultural', 'music', 'festival', 'sample-data'],
    'approved',
    TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    (SELECT id FROM cats WHERE slug = 'sports-events'),
    '[Sample] Inter-Hostel Basketball & Futsal Cup',
    'Illustrative knock-out sports tournament open to all undergraduate and PG teams.',
    'A fictional development sample tournament representing campus athletics. Matches follow a 5v5 knockout format with certified student referees, hydration stations, and live bracket boards at the main sports complex.',
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE + 1,
    '15:30',
    '19:30',
    'Main Sports Complex Courts 1 & 2 (Demo Venue)',
    CURRENT_DATE,
    NULL,
    'Rohan Verma (Demo Captain)',
    'sports.demo@campusconnect.example',
    'Non-marking court shoes are mandatory. Squad rosters must be verified 20 minutes before tip-off.',
    ARRAY['sports', 'basketball', 'tournament', 'sample-data'],
    'approved',
    FALSE
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111104',
    (SELECT id FROM cats WHERE slug = 'workshops'),
    '[Sample] Applied GenAI & Prompt Engineering Lab',
    'Illustrative hands-on 3-hour workshop on building reliable LLM workflows.',
    'This fictional workshop sample covers structured prompting, retrieval-augmented generation basics, and practical evaluation techniques using Python notebooks. Designed for beginners and intermediate builders.',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE,
    '14:00',
    '17:00',
    'Block 28 Seminar Lab 402 (Demo Venue)',
    NULL,
    'https://example.com/demo-ai-workshop',
    'Diya Kulkarni (Demo Mentor)',
    'ailab.demo@campusconnect.example',
    'Basic Python familiarity recommended. Lab systems are provided, or bring your personal laptop.',
    ARRAY['ai', 'workshop', 'python', 'sample-data'],
    'approved',
    TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111105',
    (SELECT id FROM cats WHERE slug = 'seminars'),
    '[Sample] Zero-to-One Founder Fireside Seminar',
    'Illustrative entrepreneurship seminar on validating campus startup ideas.',
    'A fictional seminar demonstrating how guest speaker talks and Q&A panels are presented on Campus Connect. Topics include problem discovery, customer interviews, and student MVP launches.',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE + 10,
    '11:00',
    '13:00',
    'Shanti Devi Mittal Auditorium (Demo Venue)',
    CURRENT_DATE + 8,
    'https://example.com/demo-founder-seminar',
    'Kabir Malhotra (Demo President)',
    'ecell.demo@campusconnect.example',
    'Seating is first-come, first-served. E-certificates provided to checked-in attendees.',
    ARRAY['startup', 'seminar', 'entrepreneurship', 'sample-data'],
    'approved',
    FALSE
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111106',
    (SELECT id FROM cats WHERE slug = 'competitions'),
    '[Sample] Golden Hour Campus Photo Walk & Contest',
    'Illustrative photography competition capturing campus architecture and student life.',
    'Fictional photography competition sample event. Participants complete a guided 90-minute campus walk and submit up to three unedited RAW/JPEG frames to the judging panel.',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE + 14,
    '16:30',
    '19:00',
    'Uni Mall Fountain Lawn (Demo Venue)',
    CURRENT_DATE + 12,
    'https://example.com/demo-photo-contest',
    'Naina Kapoor (Demo Curator)',
    'aperture.demo@campusconnect.example',
    'DSLR, mirrorless, and smartphone cameras are all eligible. No heavy AI compositing allowed.',
    ARRAY['photography', 'competition', 'art', 'sample-data'],
    'approved',
    FALSE
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111101',
    (SELECT id FROM cats WHERE slug = 'club-activities'),
    '[Sample] Open Source & Git Kickoff Meetup',
    'Illustrative past club activity archived for testing Completed event filters.',
    'This fictional past event demonstrates how completed campus events remain searchable for reference and portfolio tracking.',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
    CURRENT_DATE - 5,
    '16:00',
    '18:00',
    'Block 33 Room 204 (Demo Venue)',
    CURRENT_DATE - 6,
    NULL,
    'Aarav Sharma (Demo Lead)',
    'coding.demo@campusconnect.example',
    'Completed introductory session.',
    ARRAY['git', 'meetup', 'completed', 'sample-data'],
    'completed',
    FALSE
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Seed Illustrative Announcements
INSERT INTO public.announcements (id, event_id, club_id, title, description, category, priority, status)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    '[Sample] Venue Update: CodeSprint Check-in Moved to Gate B',
    'Illustrative urgent announcement: Team check-in for the sample CodeSprint Hackathon has shifted from Lobby A to Block 34 Auditorium Gate B to avoid congestion.',
    'Venue Changed',
    'urgent',
    'published'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    '[Sample] Registration Extended for Harmony Nights Auditions',
    'Illustrative important announcement: Solo acoustic and classical fusion slots are extended by 24 hours.',
    'Deadline Extended',
    'important',
    'published'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    NULL,
    NULL,
    '[Sample] Welcome to Campus Connect (INT335 P17)',
    'All sample events and notices shown in development seed data are fictional placeholders for testing Campus Connect discovery, filtering, and role workflows.',
    'Platform Notice',
    'normal',
    'published'
  )
ON CONFLICT (id) DO NOTHING;
