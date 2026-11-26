# Campus Connect — Testing & Quality Assurance Guide

## Automated Verification Commands

Run TypeScript checking, unit/workflow tests, and production build:
```bash
npm run typecheck
npm test
npm run build
```

## Role-by-Role Manual QA Checklist

### 1. Student Role QA
- [ ] Register a new account via `/register` and confirm role defaults to `student`.
- [ ] Navigate directly to `/club` or `/admin` as a student and verify **Access Restricted** is enforced.
- [ ] On `/events`, combine `Category = Technical Events`, `Date = This Week`, and `Club` filter; confirm matching count updates and Clear All Filters resets state.
- [ ] Open `/events/:id` and verify poster, timings, venue, instructions, contact info, and external registration link (or unavailable message when omitted).
- [ ] Bookmark and unbookmark an event; verify persistence in `/saved` across page refresh.
- [ ] Confirm pending/draft/rejected events are never shown in public discovery.

### 2. Club Member Role QA
- [ ] Sign in as a `club_member` assigned to a club and open `/club`.
- [ ] Verify Overview cards: Total Events Created, Published Events, Pending Approval, Rejected Events.
- [ ] In **Create Event**, test validation errors (empty title, `end_time <= start_time`, `registration_deadline > event_date`, invalid URL/email, invalid poster file type).
- [ ] Upload a valid JPG/PNG/WebP poster (< 5 MB), preview it, save as Draft, then Edit & Submit for Admin Approval.
- [ ] Confirm the submitted event appears in **My Events** as `Pending Approval` and does NOT appear on `/events` yet.
- [ ] Test Duplicate as Draft and Delete (with confirmation modal).
- [ ] Submit a club announcement and verify it enters `pending` status awaiting admin approval.

### 3. Administrator Role QA
- [ ] Sign in as `admin` and open `/admin`.
- [ ] Review Overview statistics and Events by Category distribution.
- [ ] Open **Event Approvals**, reject one test submission with a reason, and verify the club member sees the rejection reason in **My Events**.
- [ ] Approve a pending submission and verify it immediately appears in `/events` for students.
- [ ] Create a new Club, add/edit a Category, publish a General Campus Announcement, and assign a user's role/club in **Students & Users**.
- [ ] Verify reported events appear in **Reports** and status updates persist.

### 4. Responsive & Cross-Device QA
- [ ] Verify mobile (`375px`), tablet (`768px`), and desktop (`1440px`) viewports: mobile hamburger menu, collapsible filter panel, stacked event cards, and readable event details.
