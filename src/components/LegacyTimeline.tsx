import { LegacyItem, LegacyItemCard } from './LegacyItemCard';
import { format } from 'date-fns';

interface LegacyTimelineProps {
  items: LegacyItem[];
  showMember?: boolean;
}

export function LegacyTimeline({ items, showMember = false }: LegacyTimelineProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📭</div>
        <p className="text-gray-600">No legacy items yet.</p>
      </div>
    );
  }

  // Group items by year
  const itemsByYear = items.reduce((acc, item) => {
    const year = new Date(item.createdAt).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(item);
    return acc;
  }, {} as Record<number, LegacyItem[]>);

  const years = Object.keys(itemsByYear).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="space-y-8">
      {years.map((year) => (
        <div key={year}>
          <div className="flex items-center mb-6">
            <div className="flex-shrink-0 w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {year}
            </div>
            <div className="flex-1 ml-4 h-px bg-gray-200" />
          </div>

          <div className="space-y-6 ml-20">
            {itemsByYear[year].map((item) => (
              <div key={item.id} className="relative">
                <div className="absolute -left-16 top-6 w-3 h-3 bg-primary-400 rounded-full border-4 border-white shadow" />
                <LegacyItemCard item={item} showMember={showMember} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
