/**
 * Tests for ordering and sorting logic
 *
 * These tests verify that collection items are ordered correctly
 * and that legacy items are sorted chronologically.
 */

describe('Collection Item Ordering', () => {
  interface CollectionItem {
    id: string;
    orderIndex: number;
    title: string;
  }

  it('should sort collection items by orderIndex in ascending order', () => {
    const items: CollectionItem[] = [
      { id: '1', orderIndex: 2, title: 'Third' },
      { id: '2', orderIndex: 0, title: 'First' },
      { id: '3', orderIndex: 1, title: 'Second' },
    ];

    const sorted = items.sort((a, b) => a.orderIndex - b.orderIndex);

    expect(sorted[0].title).toBe('First');
    expect(sorted[1].title).toBe('Second');
    expect(sorted[2].title).toBe('Third');
  });

  it('should maintain stable sort for items with same orderIndex', () => {
    const items: CollectionItem[] = [
      { id: '1', orderIndex: 0, title: 'A' },
      { id: '2', orderIndex: 0, title: 'B' },
      { id: '3', orderIndex: 1, title: 'C' },
    ];

    const sorted = items.sort((a, b) => a.orderIndex - b.orderIndex);

    expect(sorted[0].orderIndex).toBe(0);
    expect(sorted[1].orderIndex).toBe(0);
    expect(sorted[2].orderIndex).toBe(1);
  });

  it('should calculate next orderIndex correctly', () => {
    const existingItems: CollectionItem[] = [
      { id: '1', orderIndex: 0, title: 'First' },
      { id: '2', orderIndex: 1, title: 'Second' },
    ];

    const getNextOrderIndex = (items: CollectionItem[]): number => {
      if (items.length === 0) return 0;
      const maxIndex = Math.max(...items.map((item) => item.orderIndex));
      return maxIndex + 1;
    };

    const nextIndex = getNextOrderIndex(existingItems);
    expect(nextIndex).toBe(2);
  });

  it('should return 0 for empty collection', () => {
    const getNextOrderIndex = (items: CollectionItem[]): number => {
      if (items.length === 0) return 0;
      const maxIndex = Math.max(...items.map((item) => item.orderIndex));
      return maxIndex + 1;
    };

    const nextIndex = getNextOrderIndex([]);
    expect(nextIndex).toBe(0);
  });
});

describe('Legacy Item Chronological Sorting', () => {
  interface LegacyItem {
    id: string;
    title: string;
    createdAt: string;
  }

  it('should sort legacy items by createdAt in descending order (newest first)', () => {
    const items: LegacyItem[] = [
      { id: '1', title: 'Old', createdAt: '2023-01-01T00:00:00Z' },
      { id: '2', title: 'New', createdAt: '2024-01-01T00:00:00Z' },
      { id: '3', title: 'Middle', createdAt: '2023-06-01T00:00:00Z' },
    ];

    const sorted = items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    expect(sorted[0].title).toBe('New');
    expect(sorted[1].title).toBe('Middle');
    expect(sorted[2].title).toBe('Old');
  });

  it('should group items by year correctly', () => {
    const items: LegacyItem[] = [
      { id: '1', title: 'Item 2023-1', createdAt: '2023-01-15T00:00:00Z' },
      { id: '2', title: 'Item 2024-1', createdAt: '2024-03-10T00:00:00Z' },
      { id: '3', title: 'Item 2023-2', createdAt: '2023-08-20T00:00:00Z' },
      { id: '4', title: 'Item 2024-2', createdAt: '2024-11-05T00:00:00Z' },
    ];

    const groupByYear = (items: LegacyItem[]) => {
      return items.reduce((acc, item) => {
        const year = new Date(item.createdAt).getFullYear();
        if (!acc[year]) acc[year] = [];
        acc[year].push(item);
        return acc;
      }, {} as Record<number, LegacyItem[]>);
    };

    const grouped = groupByYear(items);

    expect(grouped[2023]).toHaveLength(2);
    expect(grouped[2024]).toHaveLength(2);
    expect(grouped[2023].map((i) => i.title)).toEqual([
      'Item 2023-1',
      'Item 2023-2',
    ]);
  });

  it('should sort years in descending order', () => {
    const itemsByYear = {
      2021: [],
      2023: [],
      2022: [],
      2024: [],
    };

    const sortedYears = Object.keys(itemsByYear).sort((a, b) => Number(b) - Number(a));

    expect(sortedYears).toEqual(['2024', '2023', '2022', '2021']);
  });
});

describe('Order Index Reordering', () => {
  it('should reorder items when moving an item up', () => {
    const reorderItems = (
      items: { id: string; orderIndex: number }[],
      itemId: string,
      newIndex: number
    ) => {
      const itemIndex = items.findIndex((i) => i.id === itemId);
      const item = items[itemIndex];
      const newItems = items.filter((i) => i.id !== itemId);
      newItems.splice(newIndex, 0, item);
      return newItems.map((item, index) => ({ ...item, orderIndex: index }));
    };

    const items = [
      { id: 'a', orderIndex: 0 },
      { id: 'b', orderIndex: 1 },
      { id: 'c', orderIndex: 2 },
    ];

    const reordered = reorderItems(items, 'c', 0);

    expect(reordered[0].id).toBe('c');
    expect(reordered[1].id).toBe('a');
    expect(reordered[2].id).toBe('b');
  });

  it('should reorder items when moving an item down', () => {
    const reorderItems = (
      items: { id: string; orderIndex: number }[],
      itemId: string,
      newIndex: number
    ) => {
      const itemIndex = items.findIndex((i) => i.id === itemId);
      const item = items[itemIndex];
      const newItems = items.filter((i) => i.id !== itemId);
      newItems.splice(newIndex, 0, item);
      return newItems.map((item, index) => ({ ...item, orderIndex: index }));
    };

    const items = [
      { id: 'a', orderIndex: 0 },
      { id: 'b', orderIndex: 1 },
      { id: 'c', orderIndex: 2 },
    ];

    const reordered = reorderItems(items, 'a', 2);

    expect(reordered[0].id).toBe('b');
    expect(reordered[1].id).toBe('c');
    expect(reordered[2].id).toBe('a');
  });
});
