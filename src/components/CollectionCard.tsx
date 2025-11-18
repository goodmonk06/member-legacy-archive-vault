import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { formatDistanceToNow } from 'date-fns';

export interface Collection {
  id: string;
  title: string;
  descriptionMarkdown?: string;
  visibility: 'PRIVATE' | 'COMMUNITY' | 'PUBLIC';
  createdAt: string;
  _count?: {
    items: number;
  };
}

interface CollectionCardProps {
  collection: Collection;
}

const visibilityConfig = {
  PRIVATE: { icon: '🔒', color: 'bg-gray-100 text-gray-700' },
  COMMUNITY: { icon: '👥', color: 'bg-blue-100 text-blue-700' },
  PUBLIC: { icon: '🌍', color: 'bg-green-100 text-green-700' },
};

export function CollectionCard({ collection }: CollectionCardProps) {
  const visConfig = visibilityConfig[collection.visibility];

  return (
    <Link href={`/collections/${collection.id}`}>
      <div className="card-hover h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-semibold text-gray-900 flex-1">
            {collection.title}
          </h3>
          <span className={`badge ${visConfig.color} ml-2 flex-shrink-0`}>
            {visConfig.icon}
          </span>
        </div>

        {collection.descriptionMarkdown && (
          <div className="prose prose-sm text-gray-600 mb-4 flex-1 line-clamp-3">
            <ReactMarkdown>{collection.descriptionMarkdown}</ReactMarkdown>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-200 text-sm text-gray-500">
          <span>
            {collection._count?.items || 0}{' '}
            {collection._count?.items === 1 ? 'item' : 'items'}
          </span>
          <time>
            {formatDistanceToNow(new Date(collection.createdAt), {
              addSuffix: true,
            })}
          </time>
        </div>
      </div>
    </Link>
  );
}
