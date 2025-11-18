import { CollectionCard } from '@/components/CollectionCard';

async function getCollections() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/api/collections`, {
      cache: 'no-store',
    });

    if (!res.ok) throw new Error('Failed to fetch collections');
    return res.json();
  } catch (error) {
    console.error('Error fetching collections:', error);
    return [];
  }
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Highlight Collections
        </h1>
        <p className="text-gray-600">
          Curated showcases of member achievements, stories, and transformations
        </p>
      </div>

      {collections.length === 0 ? (
        <div className="text-center py-12 card">
          <div className="text-4xl mb-4">📚</div>
          <p className="text-gray-600">No collections yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection: any) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      )}
    </div>
  );
}
