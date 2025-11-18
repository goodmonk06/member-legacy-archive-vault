import { notFound } from 'next/navigation';
import { LegacyProfileHeader } from '@/components/LegacyProfileHeader';
import { LegacyTimeline } from '@/components/LegacyTimeline';

async function getLegacyProfile(memberId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/api/members/${memberId}/legacy-profile`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Failed to fetch profile');
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching legacy profile:', error);
    return null;
  }
}

async function getLegacyItems(memberId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/api/members/${memberId}/legacy-items`, {
      cache: 'no-store',
    });

    if (!res.ok) throw new Error('Failed to fetch items');
    return res.json();
  } catch (error) {
    console.error('Error fetching legacy items:', error);
    return [];
  }
}

export default async function MemberLegacyPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await getLegacyProfile(params.id);

  if (!profile) {
    notFound();
  }

  const items = await getLegacyItems(params.id);

  return (
    <div className="max-w-4xl mx-auto">
      <LegacyProfileHeader profile={profile} />

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Legacy Timeline
        </h2>
        <p className="text-gray-600">
          A chronological journey of impact and transformation
        </p>
      </div>

      <LegacyTimeline items={items} showMember={false} />
    </div>
  );
}
