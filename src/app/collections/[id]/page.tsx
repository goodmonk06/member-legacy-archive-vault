import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { LegacyItemCard } from '@/components/LegacyItemCard';

async function getCollection(collectionId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/api/collections/${collectionId}`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Failed to fetch collection');
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching collection:', error);
    return null;
  }
}

const visibilityConfig = {
  PRIVATE: { icon: '🔒', color: 'bg-gray-100 text-gray-700' },
  COMMUNITY: { icon: '👥', color: 'bg-blue-100 text-blue-700' },
  PUBLIC: { icon: '🌍', color: 'bg-green-100 text-green-700' },
};

export default async function CollectionPage({
  params,
}: {
  params: { id: string };
}) {
  const collection = await getCollection(params.id);

  if (!collection) {
    notFound();
  }

  const visConfig = visibilityConfig[collection.visibility];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Collection Header */}
      <div className="card mb-8">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-3xl font-bold text-gray-900 flex-1">
            {collection.title}
          </h1>
          <span className={`badge ${visConfig.color} text-base px-3 py-1 ml-4`}>
            <span className="mr-1">{visConfig.icon}</span>
            {collection.visibility.charAt(0) +
              collection.visibility.slice(1).toLowerCase()}
          </span>
        </div>

        {collection.descriptionMarkdown && (
          <div className="prose prose-lg max-w-none text-gray-700">
            <ReactMarkdown>{collection.descriptionMarkdown}</ReactMarkdown>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-gray-200 text-sm text-gray-600">
          <span className="font-medium">
            {collection.items.length}{' '}
            {collection.items.length === 1 ? 'item' : 'items'}
          </span>{' '}
          in this collection
        </div>
      </div>

      {/* Collection Items */}
      <div className="space-y-6">
        {collection.items.length === 0 ? (
          <div className="text-center py-12 card">
            <div className="text-4xl mb-4">📭</div>
            <p className="text-gray-600">This collection is empty.</p>
          </div>
        ) : (
          collection.items.map((item: any) => (
            <div key={item.id}>
              <LegacyItemCard item={item.legacyItem} showMember={true} />
              {item.note && (
                <div className="mt-2 ml-6 pl-4 border-l-2 border-primary-200 text-sm text-gray-600 italic">
                  <span className="font-medium">Curator note:</span> {item.note}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
