import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Visibility } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const visibility = searchParams.get('visibility') as Visibility | null;

    const where: any = {};
    if (visibility) where.visibility = visibility;

    const collections = await prisma.highlightCollection.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
    });

    return NextResponse.json(collections);
  } catch (error) {
    console.error('Error fetching collections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, descriptionMarkdown, visibility, communityId } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Missing required field: title' },
        { status: 400 }
      );
    }

    const collection = await prisma.highlightCollection.create({
      data: {
        title,
        descriptionMarkdown,
        visibility: visibility || Visibility.COMMUNITY,
        communityId,
      },
      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
    });

    return NextResponse.json(collection, { status: 201 });
  } catch (error) {
    console.error('Error creating collection:', error);
    return NextResponse.json(
      { error: 'Failed to create collection' },
      { status: 500 }
    );
  }
}
