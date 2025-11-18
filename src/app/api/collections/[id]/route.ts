import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const collection = await prisma.highlightCollection.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { orderIndex: 'asc' },
          include: {
            legacyItem: {
              include: {
                member: {
                  select: {
                    id: true,
                    name: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 }
      );
    }

    // Parse JSON fields in legacy items
    const collectionWithParsedItems = {
      ...collection,
      items: collection.items.map((item) => ({
        ...item,
        legacyItem: {
          ...item.legacyItem,
          tags: item.legacyItem.tagsJson
            ? JSON.parse(item.legacyItem.tagsJson)
            : [],
          sourceRef: item.legacyItem.sourceRefJson
            ? JSON.parse(item.legacyItem.sourceRefJson)
            : null,
          tagsJson: undefined,
          sourceRefJson: undefined,
        },
      })),
    };

    return NextResponse.json(collectionWithParsedItems);
  } catch (error) {
    console.error('Error fetching collection:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collection' },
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
    const { title, descriptionMarkdown, visibility } = body;

    const collection = await prisma.highlightCollection.update({
      where: { id },
      data: {
        title,
        descriptionMarkdown,
        visibility,
      },
    });

    return NextResponse.json(collection);
  } catch (error) {
    console.error('Error updating collection:', error);
    return NextResponse.json(
      { error: 'Failed to update collection' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    await prisma.highlightCollection.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting collection:', error);
    return NextResponse.json(
      { error: 'Failed to delete collection' },
      { status: 500 }
    );
  }
}
