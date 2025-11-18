import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Visibility, ItemType } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as ItemType | null;
    const visibility = searchParams.get('visibility') as Visibility | null;

    // Build where clause
    const where: any = { memberId: id };
    if (type) where.type = type;
    if (visibility) where.visibility = visibility;

    const items = await prisma.legacyItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Parse JSON fields
    const itemsWithParsedJson = items.map((item) => ({
      ...item,
      tags: item.tagsJson ? JSON.parse(item.tagsJson) : [],
      sourceRef: item.sourceRefJson ? JSON.parse(item.sourceRefJson) : null,
      tagsJson: undefined,
      sourceRefJson: undefined,
    }));

    return NextResponse.json(itemsWithParsedJson);
  } catch (error) {
    console.error('Error fetching legacy items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch legacy items' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, type, bodyMarkdown, tags, sourceRef, visibility } = body;

    // Validate required fields
    if (!title || !type || !bodyMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields: title, type, bodyMarkdown' },
        { status: 400 }
      );
    }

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

    // Create legacy item
    const item = await prisma.legacyItem.create({
      data: {
        memberId: id,
        title,
        type,
        bodyMarkdown,
        tagsJson: tags ? JSON.stringify(tags) : null,
        sourceRefJson: sourceRef ? JSON.stringify(sourceRef) : null,
        visibility: visibility || Visibility.PRIVATE,
      },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Parse JSON fields for response
    const itemWithParsedJson = {
      ...item,
      tags: item.tagsJson ? JSON.parse(item.tagsJson) : [],
      sourceRef: item.sourceRefJson ? JSON.parse(item.sourceRefJson) : null,
      tagsJson: undefined,
      sourceRefJson: undefined,
    };

    return NextResponse.json(itemWithParsedJson, { status: 201 });
  } catch (error) {
    console.error('Error creating legacy item:', error);
    return NextResponse.json(
      { error: 'Failed to create legacy item' },
      { status: 500 }
    );
  }
}
