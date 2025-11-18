import Link from 'next/link';

async function getMembers() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/api/members`, {
      cache: 'no-store',
    });

    if (!res.ok) throw new Error('Failed to fetch members');
    return res.json();
  } catch (error) {
    console.error('Error fetching members:', error);
    return [];
  }
}

export default async function MembersPage() {
  const members = await getMembers();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Members</h1>
        <p className="text-gray-600">
          Explore the legacy profiles of our community members
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member: any) => (
          <Link
            key={member.id}
            href={`/members/${member.id}/legacy`}
            className="card-hover"
          >
            <div className="flex items-start space-x-4">
              {member.avatarUrl && (
                <img
                  src={member.avatarUrl}
                  alt={member.name}
                  className="w-16 h-16 rounded-full"
                />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {member.name}
                </h3>
                {member.legacyProfile?.tagline && (
                  <p className="text-sm text-primary-600 mb-2 line-clamp-2">
                    {member.legacyProfile.tagline}
                  </p>
                )}
                {member.bio && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {member.bio}
                  </p>
                )}
                <div className="mt-3 text-xs text-gray-500">
                  {member._count.legacyItems} legacy{' '}
                  {member._count.legacyItems === 1 ? 'item' : 'items'}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
