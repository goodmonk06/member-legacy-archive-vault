import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: collectionId } = params;
    const body = await request.json();
    const { legacyItemId, orderIndex, note } = body;

    if (!legacyItemId) {
      return NextResponse.json(
        { error: 'Missing required field: legacyItemId' },
        { status: 400 }
      );
    }

    // Check if collection exists
    const collection = await prisma.highlightCollection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 }
      );
    }

    // Check if item exists
    const legacyItem = await prisma.legacyItem.findUnique({
      where: { id: legacyItemId },
    });

    if (!legacyItem) {
      return NextResponse.json(
        { error: 'Legacy item not found' },
        { status: 404 }
      );
    }

    // Get the highest order index if not provided
    let finalOrderIndex = orderIndex;
    if (finalOrderIndex === undefined) {
      const highestOrder = await prisma.highlightCollectionItem.findFirst({
        where: { collectionId },
        orderBy: { orderIndex: 'desc' },
      });
      finalOrderIndex = highestOrder ? highestOrder.orderIndex + 1 : 0;
    }

    // Add item to collection
    const collectionItem = await prisma.highlightCollectionItem.create({
      data: {
        collectionId,
        legacyItemId,
        orderIndex: finalOrderIndex,
        note,
      },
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
    });

    return NextResponse.json(collectionItem, { status: 201 });
  } catch (error: any) {
    console.error('Error adding item to collection:', error);

    // Handle unique constraint violation
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Item already exists in this collection' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to add item to collection' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: collectionId } = params;
    const { searchParams } = new URL(request.url);
    const legacyItemId = searchParams.get('legacyItemId');

    if (!legacyItemId) {
      return NextResponse.json(
        { error: 'Missing required parameter: legacyItemId' },
        { status: 400 }
      );
    }

    await prisma.highlightCollectionItem.delete({
      where: {
        collectionId_legacyItemId: {
          collectionId,
          legacyItemId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing item from collection:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from collection' },
      { status: 500 }
    );
  }
}
