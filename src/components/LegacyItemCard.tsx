import { formatDistanceToNow } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export type LegacyItemType = 'TESTIMONY' | 'ACHIEVEMENT' | 'STORY' | 'ARTIFACT';

export interface LegacyItem {
  id: string;
  title: string;
  type: LegacyItemType;
  bodyMarkdown: string;
  tags?: string[];
  sourceRef?: {
    type: string;
    url: string;
    title?: string;
    stars?: number;
  } | null;
  createdAt: string;
  member?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

interface LegacyItemCardProps {
  item: LegacyItem;
  showMember?: boolean;
}

const typeConfig: Record<
  LegacyItemType,
  { icon: string; color: string; label: string }
> = {
  TESTIMONY: {
    icon: '💬',
    color: 'bg-blue-100 text-blue-800',
    label: 'Testimony',
  },
  ACHIEVEMENT: {
    icon: '🏆',
    color: 'bg-yellow-100 text-yellow-800',
    label: 'Achievement',
  },
  STORY: {
    icon: '📖',
    color: 'bg-purple-100 text-purple-800',
    label: 'Story',
  },
  ARTIFACT: {
    icon: '🔗',
    color: 'bg-green-100 text-green-800',
    label: 'Artifact',
  },
};

export function LegacyItemCard({ item, showMember = false }: LegacyItemCardProps) {
  const config = typeConfig[item.type];

  return (
    <div className="card-hover">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {showMember && item.member && (
            <div className="flex items-center space-x-2">
              {item.member.avatarUrl && (
                <img
                  src={item.member.avatarUrl}
                  alt={item.member.name}
                  className="w-8 h-8 rounded-full"
                />
              )}
              <span className="text-sm font-medium text-gray-700">
                {item.member.name}
              </span>
              <span className="text-gray-400">·</span>
            </div>
          )}
          <span className={`badge ${config.color}`}>
            <span className="mr-1">{config.icon}</span>
            {config.label}
          </span>
        </div>
        <time className="text-sm text-gray-500">
          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
        </time>
      </div>

      <h3 className="text-xl font-semibold text-gray-900 mb-3">
        {item.title}
      </h3>

      <div className="prose prose-sm max-w-none text-gray-700 mb-4">
        <ReactMarkdown>{item.bodyMarkdown}</ReactMarkdown>
      </div>

      {item.tags && item.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="badge bg-gray-100 text-gray-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {item.sourceRef && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <a
            href={item.sourceRef.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            <span className="mr-2">🔗</span>
            {item.sourceRef.title || 'View Source'}
            {item.sourceRef.stars && (
              <span className="ml-2 text-gray-500">
                ⭐ {item.sourceRef.stars}
              </span>
            )}
          </a>
        </div>
      )}
    </div>
  );
}
