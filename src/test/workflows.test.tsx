import { beforeEach, describe, expect, it } from 'vitest';
import { demoStore } from '../lib/demoData';
import { campusService, setOfflinePreviewEnabled } from '../services/campusService';

describe('campusService role & discovery workflows (Offline Preview Store)', () => {
  beforeEach(() => {
    setOfflinePreviewEnabled(true);
  });

  it('filters published events by category, club, and search together without leaking drafts/pending', async () => {
    const results = await campusService.getPublishedEvents({
      categoryId: 'cat-tech',
      clubId: '11111111-1111-4111-8111-111111111101',
      search: 'CodeSprint',
    });

    expect(results.length).toBe(1);
    expect(results[0].title).toContain('CodeSprint');
    // Ensure pending/draft events are never returned in public discovery
    const allPublic = await campusService.getPublishedEvents();
    expect(allPublic.some((e) => e.status === 'pending_approval' || e.status === 'draft')).toBe(
      false
    );
  });

  it('supports student bookmark add and remove', async () => {
    const studentId = 'demo-student-1';
    const eventId = '22222222-2222-4222-8222-222222222202';

    const added = await campusService.toggleBookmark(studentId, eventId, false);
    expect(added).toBe(true);
    const listAfterAdd = await campusService.getStudentBookmarks(studentId);
    expect(listAfterAdd.some((b) => b.event_id === eventId)).toBe(true);

    const removed = await campusService.toggleBookmark(studentId, eventId, true);
    expect(removed).toBe(false);
  });

  it('supports club event draft -> pending -> admin approval -> public visibility', async () => {
    const created = await campusService.createEvent(
      '11111111-1111-4111-8111-111111111101',
      'demo-club-1',
      {
        title: 'Integration Test Robotics Expo',
        category_id: 'cat-tech',
        poster_url: 'https://example.com/robotics.png',
        short_description: 'Test robotics showcase for automated test verification.',
        full_description:
          'Complete test description for robotics showcase event verifying draft, pending, and approval states.',
        event_date: '2026-12-20',
        start_time: '10:00',
        end_time: '16:00',
        venue: 'Block 35 Lab',
        registration_deadline: '2026-12-19',
        registration_url: 'https://example.com/robotics',
        contact_person: 'Aarav Sharma',
        contact_email: 'coding.demo@campusconnect.example',
        instructions: 'Bring ID',
        tags: 'robotics, test',
      },
      'pending_approval'
    );

    expect(created.status).toBe('pending_approval');

    // Not visible to students yet
    const publicBefore = await campusService.getPublishedEvents({ search: 'Integration Test Robotics' });
    expect(publicBefore.length).toBe(0);

    // Admin approves
    const approved = await campusService.reviewEvent(created.id, 'approved', 'demo-admin-1');
    expect(approved.status).toBe('approved');

    // Now visible in public discovery
    const publicAfter = await campusService.getPublishedEvents({ search: 'Integration Test Robotics' });
    expect(publicAfter.length).toBe(1);

    // Cleanup from in-memory store
    demoStore.events = demoStore.events.filter((e) => e.id !== created.id);
  });
});
