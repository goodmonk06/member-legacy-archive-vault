import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';

export interface Member {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  joinedAt: string;
}

export interface LegacyProfile {
  id: string;
  tagline?: string;
  summaryMarkdown?: string;
  visibility: 'PRIVATE' | 'COMMUNITY' | 'PUBLIC';
  member: Member;
}

interface LegacyProfileHeaderProps {
  profile: LegacyProfile;
}

const visibilityConfig = {
  PRIVATE: { icon: '🔒', label: 'Private', color: 'text-gray-600' },
  COMMUNITY: { icon: '👥', label: 'Community', color: 'text-blue-600' },
  PUBLIC: { icon: '🌍', label: 'Public', color: 'text-green-600' },
};

export function LegacyProfileHeader({ profile }: LegacyProfileHeaderProps) {
  const { member } = profile;
  const visConfig = visibilityConfig[profile.visibility];

  return (
    <div className="card mb-8">
      <div className="flex items-start space-x-6">
        {member.avatarUrl && (
          <img
            src={member.avatarUrl}
            alt={member.name}
            className="w-24 h-24 rounded-full border-4 border-primary-100"
          />
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {member.name}
              </h1>
              {profile.tagline && (
                <p className="text-xl text-primary-600 font-medium mb-3">
                  {profile.tagline}
                </p>
              )}
            </div>

            <span className={`badge ${visConfig.color} bg-opacity-10`}>
              <span className="mr-1">{visConfig.icon}</span>
              {visConfig.label}
            </span>
          </div>

          {member.bio && (
            <p className="text-gray-600 mb-3">{member.bio}</p>
          )}

          <p className="text-sm text-gray-500">
            Member since {format(new Date(member.joinedAt), 'MMMM yyyy')}
          </p>
        </div>
      </div>

      {profile.summaryMarkdown && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Legacy Summary
          </h2>
          <div className="prose prose-sm max-w-none text-gray-700">
            <ReactMarkdown>{profile.summaryMarkdown}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
