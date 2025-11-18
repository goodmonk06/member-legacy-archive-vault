/**
 * Tests for visibility logic
 *
 * These tests verify that the visibility enum and filtering work correctly
 * for legacy profiles, items, and collections.
 */

import { Visibility } from '@prisma/client';

describe('Visibility Enum', () => {
  it('should have three visibility levels', () => {
    expect(Object.values(Visibility)).toHaveLength(3);
  });

  it('should include PRIVATE visibility', () => {
    expect(Visibility.PRIVATE).toBe('PRIVATE');
  });

  it('should include COMMUNITY visibility', () => {
    expect(Visibility.COMMUNITY).toBe('COMMUNITY');
  });

  it('should include PUBLIC visibility', () => {
    expect(Visibility.PUBLIC).toBe('PUBLIC');
  });
});

describe('Visibility Filtering Logic', () => {
  // Mock data
  const items = [
    { id: '1', title: 'Private Item', visibility: Visibility.PRIVATE },
    { id: '2', title: 'Community Item', visibility: Visibility.COMMUNITY },
    { id: '3', title: 'Public Item', visibility: Visibility.PUBLIC },
  ];

  it('should filter items by PRIVATE visibility', () => {
    const filtered = items.filter((item) => item.visibility === Visibility.PRIVATE);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Private Item');
  });

  it('should filter items by COMMUNITY visibility', () => {
    const filtered = items.filter((item) => item.visibility === Visibility.COMMUNITY);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Community Item');
  });

  it('should filter items by PUBLIC visibility', () => {
    const filtered = items.filter((item) => item.visibility === Visibility.PUBLIC);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Public Item');
  });

  it('should return public and community items for authenticated users', () => {
    const visibleToAuthenticated = items.filter(
      (item) =>
        item.visibility === Visibility.PUBLIC ||
        item.visibility === Visibility.COMMUNITY
    );
    expect(visibleToAuthenticated).toHaveLength(2);
  });

  it('should return only public items for anonymous users', () => {
    const visibleToAnonymous = items.filter(
      (item) => item.visibility === Visibility.PUBLIC
    );
    expect(visibleToAnonymous).toHaveLength(1);
    expect(visibleToAnonymous[0].title).toBe('Public Item');
  });
});

describe('Visibility Permission Logic', () => {
  type UserRole = 'owner' | 'community-member' | 'anonymous';

  const canView = (itemVisibility: Visibility, userRole: UserRole): boolean => {
    if (itemVisibility === Visibility.PUBLIC) return true;
    if (itemVisibility === Visibility.COMMUNITY && userRole !== 'anonymous') return true;
    if (itemVisibility === Visibility.PRIVATE && userRole === 'owner') return true;
    return false;
  };

  it('owner can view all visibility levels', () => {
    expect(canView(Visibility.PRIVATE, 'owner')).toBe(true);
    expect(canView(Visibility.COMMUNITY, 'owner')).toBe(true);
    expect(canView(Visibility.PUBLIC, 'owner')).toBe(true);
  });

  it('community member can view community and public items', () => {
    expect(canView(Visibility.PRIVATE, 'community-member')).toBe(false);
    expect(canView(Visibility.COMMUNITY, 'community-member')).toBe(true);
    expect(canView(Visibility.PUBLIC, 'community-member')).toBe(true);
  });

  it('anonymous user can only view public items', () => {
    expect(canView(Visibility.PRIVATE, 'anonymous')).toBe(false);
    expect(canView(Visibility.COMMUNITY, 'anonymous')).toBe(false);
    expect(canView(Visibility.PUBLIC, 'anonymous')).toBe(true);
  });
});
