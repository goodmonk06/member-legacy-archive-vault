import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const members = await prisma.member.findMany({
      orderBy: { joinedAt: 'asc' },
      include: {
        legacyProfile: {
          select: {
            tagline: true,
            visibility: true,
          },
        },
        _count: {
          select: {
            legacyItems: true,
          },
        },
      },
    });

    return NextResponse.json(members);
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json(
      { error: 'Failed to fetch members' },
      { status: 500 }
    );
  }
}
