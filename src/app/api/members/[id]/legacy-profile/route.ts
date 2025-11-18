import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const profile = await prisma.legacyProfile.findUnique({
      where: { memberId: id },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            bio: true,
            joinedAt: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: 'Legacy profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error fetching legacy profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch legacy profile' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { tagline, summaryMarkdown, visibility } = body;

    // Check if member exists
    const member = await prisma.member.findUnique({
      where: { id },
    });

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    // Upsert legacy profile
    const profile = await prisma.legacyProfile.upsert({
      where: { memberId: id },
      update: {
        tagline,
        summaryMarkdown,
        visibility,
      },
      create: {
        memberId: id,
        tagline,
        summaryMarkdown,
        visibility,
      },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            bio: true,
            joinedAt: true,
          },
        },
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error updating legacy profile:', error);
    return NextResponse.json(
      { error: 'Failed to update legacy profile' },
      { status: 500 }
    );
  }
}
