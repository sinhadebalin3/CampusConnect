import type {
  Announcement,
  Bookmark,
  CampusEvent,
  Category,
  Club,
  ClubMembership,
  EventReport,
  Profile,
} from '../types/database';
import { toLocalDateISO } from '../utils/validation';

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalDateISO(d);
}

function makePosterSvg(title: string, subtitle: string, bgStart: string, bgEnd: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="960" height="600" fill="url(#g)"/>
    <circle cx="820" cy="110" r="140" fill="${accent}" opacity="0.18"/>
    <circle cx="140" cy="520" r="180" fill="#ffffff" opacity="0.06"/>
    <rect x="64" y="64" width="210" height="36" rx="18" fill="${accent}"/>
    <text x="169" y="88" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#10243E" text-anchor="middle">CAMPUS CONNECT SAMPLE</text>
    <text x="64" y="290" font-family="Poppins, Arial, sans-serif" font-size="44" font-weight="700" fill="#FFFFFF">${title}</text>
    <text x="64" y="346" font-family="Inter, Arial, sans-serif" font-size="22" fill="#E2E8F0">${subtitle}</text>
    <rect x="64" y="420" width="140" height="6" rx="3" fill="${accent}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-tech',
    name: 'Technical Events',
    slug: 'technical-events',
    description: 'Hackathons, coding sprints, robotics, cloud & AI engineering challenges.',
    icon: 'Cpu',
    color: '#2563EB',
    display_order: 1,
  },
  {
    id: 'cat-cultural',
    name: 'Cultural Events',
    slug: 'cultural-events',
    description: 'Music nights, dance showcases, theatre, fine arts, and heritage celebrations.',
    icon: 'Music',
    color: '#9333EA',
    display_order: 2,
  },
  {
    id: 'cat-sports',
    name: 'Sports Events',
    slug: 'sports-events',
    description: 'Inter-hostel tournaments, athletics, cricket, basketball, and esports.',
    icon: 'Trophy',
    color: '#16A34A',
    display_order: 3,
  },
  {
    id: 'cat-workshops',
    name: 'Workshops',
    slug: 'workshops',
    description: 'Hands-on skill labs, tool bootcamps, and guided practical training sessions.',
    icon: 'Wrench',
    color: '#EA580C',
    display_order: 4,
  },
  {
    id: 'cat-seminars',
    name: 'Seminars',
    slug: 'seminars',
    description: 'Expert talks, research colloquiums, industry panels, and career sessions.',
    icon: 'Mic',
    color: '#0284C7',
    display_order: 5,
  },
  {
    id: 'cat-competitions',
    name: 'Competitions',
    slug: 'competitions',
    description: 'Debates, quizzes, photography contests, designathons, and case challenges.',
    icon: 'Award',
    color: '#D97706',
    display_order: 6,
  },
  {
    id: 'cat-festivals',
    name: 'Festivals',
    slug: 'festivals',
    description: 'Annual campus-wide fests, tech-cultural mega carnivals, and open-air nights.',
    icon: 'Sparkles',
    color: '#DB2777',
    display_order: 7,
  },
  {
    id: 'cat-club',
    name: 'Club Activities',
    slug: 'club-activities',
    description: 'Weekly club meetups, orientation drives, jam sessions, and member socials.',
    icon: 'Users',
    color: '#0D9488',
    display_order: 8,
  },
  {
    id: 'cat-entrepreneurship',
    name: 'Entrepreneurship',
    slug: 'entrepreneurship',
    description: 'Startup pitch days, founder fireside chats, ideation labs, and e-cell meets.',
    icon: 'Rocket',
    color: '#4F46E5',
    display_order: 9,
  },
  {
    id: 'cat-other',
    name: 'Other Events',
    slug: 'other-events',
    description: 'Community drives, blood donation camps, sustainability walks, and general notices.',
    icon: 'Calendar',
    color: '#475569',
    display_order: 10,
  },
];

export const DEMO_CLUBS: Club[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    club_name: 'Coding & Algorithms Society (Demo)',
    slug: 'coding-club',
    description:
      'Fictional student developer collective hosting hackathons, DSA sprints, and open-source nights.',
    contact_email: 'coding.demo@campusconnect.example',
    category_focus: 'Technical Events',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    club_name: 'Spectrum Cultural Guild (Demo)',
    slug: 'spectrum-cultural',
    description:
      'Fictional performing arts, music, drama, and campus festival production society.',
    contact_email: 'culture.demo@campusconnect.example',
    category_focus: 'Cultural Events',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    club_name: 'Campus Athletics Council (Demo)',
    slug: 'athletics-council',
    description:
      'Fictional student sports body organizing inter-department leagues and fitness meets.',
    contact_email: 'sports.demo@campusconnect.example',
    category_focus: 'Sports Events',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    club_name: 'AI & Data Lab Collective (Demo)',
    slug: 'ai-data-lab',
    description: 'Fictional applied machine learning and research workshop community.',
    contact_email: 'ailab.demo@campusconnect.example',
    category_focus: 'Workshops',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    club_name: 'VentureSpark E-Cell (Demo)',
    slug: 'venturespark-ecell',
    description:
      'Fictional student entrepreneurship cell hosting founder talks and pitch competitions.',
    contact_email: 'ecell.demo@campusconnect.example',
    category_focus: 'Entrepreneurship',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    club_name: 'Aperture Lens Club (Demo)',
    slug: 'aperture-lens',
    description: 'Fictional photography, filmmaking, and visual storytelling society.',
    contact_email: 'aperture.demo@campusconnect.example',
    category_focus: 'Competitions',
    is_verified: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_PROFILES: Profile[] = [
  {
    id: 'demo-student-1',
    full_name: 'Ananya Verma (Preview Student)',
    email: 'student.preview@campusconnect.example',
    role: 'student',
    student_id: '12304567',
    department: 'B.Tech CSE',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-club-1',
    full_name: 'Aarav Sharma (Preview Club Lead)',
    email: 'club.preview@campusconnect.example',
    role: 'club_member',
    student_id: '12209812',
    department: 'B.Tech CSE',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-admin-1',
    full_name: 'Dr. Kavita Rao (Preview Admin)',
    email: 'admin.preview@campusconnect.example',
    role: 'admin',
    department: 'Division of Student Welfare',
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_CLUB_MEMBERSHIPS: ClubMembership[] = [
  {
    id: 'cm-demo-1',
    profile_id: 'demo-club-1',
    club_id: DEMO_CLUBS[0].id,
    membership_role: 'president',
    created_at: new Date().toISOString(),
    club: DEMO_CLUBS[0],
  },
];

function createInitialEvents(): CampusEvent[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: '22222222-2222-4222-8222-222222222201',
      club_id: DEMO_CLUBS[0].id,
      category_id: 'cat-tech',
      created_by: 'demo-club-1',
      title: '[Sample] CodeSprint 24-Hour Campus Hackathon',
      short_description:
        'Illustrative 24-hour team coding challenge building practical solutions for student life.',
      full_description:
        'This fictional development sample event demonstrates a multi-track campus hackathon. Teams of 2 to 4 students collaborate on real-world campus utility prototypes across EdTech, Sustainability, and Smart Campus tracks. Mentors from senior batches conduct checkpoints at 6 PM and midnight.',
      poster_url: makePosterSvg(
        'CodeSprint 24h Hackathon',
        'Coding &amp; Algorithms Society · Technical Track',
        '#10243E',
        '#2563EB',
        '#F2A541'
      ),
      event_date: offsetDate(2),
      start_time: '09:30',
      end_time: '18:30',
      venue: 'Block 34 Innovation Auditorium (Demo Venue)',
      registration_deadline: offsetDate(1),
      registration_url: 'https://example.com/demo-codesprint-register',
      contact_person: 'Aarav Sharma (Demo Lead)',
      contact_email: 'coding.demo@campusconnect.example',
      instructions:
        'Bring your student ID card, laptop, and charger. Team formation help is available at the registration desk at 9:00 AM.',
      tags: ['hackathon', 'coding', 'sample-data'],
      status: 'approved',
      is_featured: true,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[0],
      category: DEMO_CATEGORIES[0],
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      club_id: DEMO_CLUBS[1].id,
      category_id: 'cat-festivals',
      title: '[Sample] Harmony Nights: Autumn Cultural Fest',
      short_description:
        'Illustrative evening showcase of acoustic bands, folk fusion, and street theatre.',
      full_description:
        'This fictional sample event illustrates how large cultural festivals appear on Campus Connect. Featuring student music ensembles, contemporary dance crews, and open-air food stalls, all schedule updates and stage timings are kept in one place.',
      poster_url: makePosterSvg(
        'Harmony Nights Fest',
        'Spectrum Cultural Guild · Live Music &amp; Theatre',
        '#3B0764',
        '#9333EA',
        '#F2A541'
      ),
      event_date: offsetDate(5),
      start_time: '17:00',
      end_time: '21:30',
      venue: 'Central Open-Air Amphitheatre (Demo Venue)',
      registration_deadline: offsetDate(4),
      registration_url: 'https://example.com/demo-harmony-passes',
      contact_person: 'Meera Nair (Demo Coordinator)',
      contact_email: 'culture.demo@campusconnect.example',
      instructions:
        'Entry is free with valid university ID. Gates open 30 minutes prior to the opening performance.',
      tags: ['cultural', 'music', 'festival', 'sample-data'],
      status: 'approved',
      is_featured: true,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[1],
      category: DEMO_CATEGORIES[6],
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      club_id: DEMO_CLUBS[2].id,
      category_id: 'cat-sports',
      title: '[Sample] Inter-Hostel Basketball & Futsal Cup',
      short_description:
        'Illustrative knock-out sports tournament open to all undergraduate and PG teams.',
      full_description:
        'A fictional development sample tournament representing campus athletics. Matches follow a 5v5 knockout format with certified student referees, hydration stations, and live bracket boards at the main sports complex.',
      poster_url: makePosterSvg(
        'Inter-Hostel Sports Cup',
        'Campus Athletics Council · Basketball &amp; Futsal',
        '#064E3B',
        '#16A34A',
        '#F2A541'
      ),
      event_date: offsetDate(1),
      start_time: '15:30',
      end_time: '19:30',
      venue: 'Main Sports Complex Courts 1 & 2 (Demo Venue)',
      registration_deadline: offsetDate(0),
      registration_url: null,
      contact_person: 'Rohan Verma (Demo Captain)',
      contact_email: 'sports.demo@campusconnect.example',
      instructions:
        'Non-marking court shoes are mandatory. Squad rosters must be verified 20 minutes before tip-off.',
      tags: ['sports', 'basketball', 'tournament', 'sample-data'],
      status: 'approved',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[2],
      category: DEMO_CATEGORIES[2],
    },
    {
      id: '22222222-2222-4222-8222-222222222204',
      club_id: DEMO_CLUBS[3].id,
      category_id: 'cat-workshops',
      title: '[Sample] Applied GenAI & Prompt Engineering Lab',
      short_description:
        'Illustrative hands-on 3-hour workshop on building reliable LLM workflows.',
      full_description:
        'This fictional workshop sample covers structured prompting, retrieval-augmented generation basics, and practical evaluation techniques using Python notebooks. Designed for beginners and intermediate builders.',
      poster_url: makePosterSvg(
        'Applied GenAI Lab',
        'AI &amp; Data Lab Collective · Hands-On Workshop',
        '#17365D',
        '#EA580C',
        '#F2A541'
      ),
      event_date: offsetDate(0),
      start_time: '18:00',
      end_time: '21:00',
      venue: 'Block 28 Seminar Lab 402 (Demo Venue)',
      registration_deadline: null,
      registration_url: 'https://example.com/demo-ai-workshop',
      contact_person: 'Diya Kulkarni (Demo Mentor)',
      contact_email: 'ailab.demo@campusconnect.example',
      instructions:
        'Basic Python familiarity recommended. Lab systems are provided, or bring your personal laptop.',
      tags: ['ai', 'workshop', 'python', 'sample-data'],
      status: 'approved',
      is_featured: true,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[3],
      category: DEMO_CATEGORIES[3],
    },
    {
      id: '22222222-2222-4222-8222-222222222205',
      club_id: DEMO_CLUBS[4].id,
      category_id: 'cat-seminars',
      title: '[Sample] Zero-to-One Founder Fireside Seminar',
      short_description:
        'Illustrative entrepreneurship seminar on validating campus startup ideas.',
      full_description:
        'A fictional seminar demonstrating how guest speaker talks and Q&A panels are presented on Campus Connect. Topics include problem discovery, customer interviews, and student MVP launches.',
      poster_url: makePosterSvg(
        'Zero-to-One Founder Talk',
        'VentureSpark E-Cell · Entrepreneurship Seminar',
        '#1E1B4B',
        '#4F46E5',
        '#F2A541'
      ),
      event_date: offsetDate(10),
      start_time: '11:00',
      end_time: '13:00',
      venue: 'Shanti Devi Mittal Auditorium (Demo Venue)',
      registration_deadline: offsetDate(8),
      registration_url: 'https://example.com/demo-founder-seminar',
      contact_person: 'Kabir Malhotra (Demo President)',
      contact_email: 'ecell.demo@campusconnect.example',
      instructions:
        'Seating is first-come, first-served. E-certificates provided to checked-in attendees.',
      tags: ['startup', 'seminar', 'entrepreneurship', 'sample-data'],
      status: 'approved',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[4],
      category: DEMO_CATEGORIES[4],
    },
    {
      id: '22222222-2222-4222-8222-222222222206',
      club_id: DEMO_CLUBS[5].id,
      category_id: 'cat-competitions',
      title: '[Sample] Golden Hour Campus Photo Walk & Contest',
      short_description:
        'Illustrative photography competition capturing campus architecture and student life.',
      full_description:
        'Fictional photography competition sample event. Participants complete a guided 90-minute campus walk and submit up to three unedited RAW/JPEG frames to the judging panel.',
      poster_url: makePosterSvg(
        'Golden Hour Photo Walk',
        'Aperture Lens Club · Campus Photography Contest',
        '#17365D',
        '#D97706',
        '#FFFFFF'
      ),
      event_date: offsetDate(14),
      start_time: '16:30',
      end_time: '19:00',
      venue: 'Uni Mall Fountain Lawn (Demo Venue)',
      registration_deadline: offsetDate(12),
      registration_url: 'https://example.com/demo-photo-contest',
      contact_person: 'Naina Kapoor (Demo Curator)',
      contact_email: 'aperture.demo@campusconnect.example',
      instructions:
        'DSLR, mirrorless, and smartphone cameras are all eligible. No heavy AI compositing allowed.',
      tags: ['photography', 'competition', 'art', 'sample-data'],
      status: 'approved',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[5],
      category: DEMO_CATEGORIES[5],
    },
    {
      id: '22222222-2222-4222-8222-222222222207',
      club_id: DEMO_CLUBS[0].id,
      category_id: 'cat-club',
      title: '[Sample] Open Source & Git Kickoff Meetup',
      short_description:
        'Illustrative past club activity archived for testing Completed event filters.',
      full_description:
        'This fictional past event demonstrates how completed campus events remain searchable for reference and portfolio tracking.',
      poster_url: makePosterSvg(
        'Open Source &amp; Git Meetup',
        'Coding &amp; Algorithms Society · Completed Session',
        '#0F172A',
        '#0D9488',
        '#F2A541'
      ),
      event_date: offsetDate(-5),
      start_time: '16:00',
      end_time: '18:00',
      venue: 'Block 33 Room 204 (Demo Venue)',
      registration_deadline: offsetDate(-6),
      registration_url: null,
      contact_person: 'Aarav Sharma (Demo Lead)',
      contact_email: 'coding.demo@campusconnect.example',
      instructions: 'Completed introductory session.',
      tags: ['git', 'meetup', 'completed', 'sample-data'],
      status: 'completed',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[0],
      category: DEMO_CATEGORIES[7],
    },
    {
      id: '22222222-2222-4222-8222-222222222208',
      club_id: DEMO_CLUBS[0].id,
      category_id: 'cat-tech',
      created_by: 'demo-club-1',
      title: '[Sample Pending] Cloud Native Kubernetes Jam',
      short_description:
        'Illustrative pending submission awaiting administrator review in the Approval Queue.',
      full_description:
        'This fictional event is in Pending Approval state so evaluators can test the Club Member submission view and the Admin approval/rejection workflow.',
      poster_url: makePosterSvg(
        'Cloud Native K8s Jam',
        'Coding &amp; Algorithms Society · Pending Review',
        '#10243E',
        '#2F6690',
        '#F2A541'
      ),
      event_date: offsetDate(7),
      start_time: '14:00',
      end_time: '17:30',
      venue: 'Block 34 Cloud Lab 101 (Demo Venue)',
      registration_deadline: offsetDate(6),
      registration_url: 'https://example.com/demo-k8s-jam',
      contact_person: 'Aarav Sharma (Demo Lead)',
      contact_email: 'coding.demo@campusconnect.example',
      instructions: 'Bring laptop with Docker Desktop installed.',
      tags: ['cloud', 'kubernetes', 'sample-data'],
      status: 'pending_approval',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[0],
      category: DEMO_CATEGORIES[0],
    },
    {
      id: '22222222-2222-4222-8222-222222222209',
      club_id: DEMO_CLUBS[0].id,
      category_id: 'cat-workshops',
      created_by: 'demo-club-1',
      title: '[Sample Draft] TypeScript & React Architecture Clinic',
      short_description:
        'Illustrative draft event saved by a club coordinator prior to submission.',
      full_description:
        'Draft event demonstrating how club coordinators can save work-in-progress events before submitting them to administrators for approval.',
      poster_url: makePosterSvg(
        'TypeScript &amp; React Clinic',
        'Coding &amp; Algorithms Society · Draft Workshop',
        '#1E293B',
        '#334155',
        '#F2A541'
      ),
      event_date: offsetDate(12),
      start_time: '15:00',
      end_time: '17:00',
      venue: 'Block 33 Lab 305 (Demo Venue)',
      registration_deadline: offsetDate(11),
      registration_url: null,
      contact_person: 'Aarav Sharma (Demo Lead)',
      contact_email: 'coding.demo@campusconnect.example',
      instructions: 'Node.js 20+ required.',
      tags: ['react', 'typescript', 'draft'],
      status: 'draft',
      is_featured: false,
      created_at: nowIso,
      updated_at: nowIso,
      club: DEMO_CLUBS[0],
      category: DEMO_CATEGORIES[3],
    },
  ];
}

function createInitialAnnouncements(): Announcement[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: '33333333-3333-4333-8333-333333333301',
      event_id: '22222222-2222-4222-8222-222222222201',
      club_id: DEMO_CLUBS[0].id,
      title: '[Sample] Venue Update: CodeSprint Check-in Moved to Gate B',
      description:
        'Illustrative urgent announcement: Team check-in for the sample CodeSprint Hackathon has shifted from Lobby A to Block 34 Auditorium Gate B to avoid congestion.',
      category: 'Venue Changed',
      priority: 'urgent',
      status: 'published',
      created_at: nowIso,
      event: {
        id: '22222222-2222-4222-8222-222222222201',
        title: '[Sample] CodeSprint 24-Hour Campus Hackathon',
        event_date: offsetDate(2),
      },
      club: {
        id: DEMO_CLUBS[0].id,
        club_name: DEMO_CLUBS[0].club_name,
        slug: DEMO_CLUBS[0].slug,
      },
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      event_id: '22222222-2222-4222-8222-222222222202',
      club_id: DEMO_CLUBS[1].id,
      title: '[Sample] Registration Extended for Harmony Nights Auditions',
      description:
        'Illustrative important announcement: Solo acoustic and classical fusion slots are extended by 24 hours.',
      category: 'Deadline Extended',
      priority: 'important',
      status: 'published',
      created_at: nowIso,
      event: {
        id: '22222222-2222-4222-8222-222222222202',
        title: '[Sample] Harmony Nights: Autumn Cultural Fest',
        event_date: offsetDate(5),
      },
      club: {
        id: DEMO_CLUBS[1].id,
        club_name: DEMO_CLUBS[1].club_name,
        slug: DEMO_CLUBS[1].slug,
      },
    },
    {
      id: '33333333-3333-4333-8333-333333333303',
      event_id: null,
      club_id: null,
      title: '[Sample] Welcome to Campus Connect (INT335 P17)',
      description:
        'All sample events and notices in Offline Preview Mode are fictional placeholders for testing Campus Connect discovery, filtering, and role workflows.',
      category: 'Platform Notice',
      priority: 'normal',
      status: 'published',
      created_at: nowIso,
      event: null,
      club: null,
    },
  ];
}

export interface DemoStore {
  profiles: Profile[];
  clubs: Club[];
  clubMemberships: ClubMembership[];
  categories: Category[];
  events: CampusEvent[];
  announcements: Announcement[];
  bookmarks: Bookmark[];
  reports: EventReport[];
}

export const demoStore: DemoStore = {
  profiles: [...DEMO_PROFILES],
  clubs: [...DEMO_CLUBS],
  clubMemberships: [...DEMO_CLUB_MEMBERSHIPS],
  categories: [...DEMO_CATEGORIES],
  events: createInitialEvents(),
  announcements: createInitialAnnouncements(),
  bookmarks: [
    {
      id: 'bm-demo-1',
      student_id: 'demo-student-1',
      event_id: '22222222-2222-4222-8222-222222222201',
      created_at: new Date().toISOString(),
    },
  ],
  reports: [],
};
