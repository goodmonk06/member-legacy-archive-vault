import { PrismaClient, Visibility, ItemType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clean up existing data
  await prisma.highlightCollectionItem.deleteMany();
  await prisma.highlightCollection.deleteMany();
  await prisma.legacyItem.deleteMany();
  await prisma.legacyProfile.deleteMany();
  await prisma.member.deleteMany();

  console.log('✅ Cleaned existing data');

  // Create members
  const sarah = await prisma.member.create({
    data: {
      email: 'sarah@example.com',
      name: 'Sarah Chen',
      avatarUrl: 'https://i.pravatar.cc/150?img=1',
      bio: 'Community builder and mentor',
      joinedAt: new Date('2023-01-15'),
    },
  });

  const marcus = await prisma.member.create({
    data: {
      email: 'marcus@example.com',
      name: 'Marcus Johnson',
      avatarUrl: 'https://i.pravatar.cc/150?img=12',
      bio: 'Technical lead and educator',
      joinedAt: new Date('2023-03-20'),
    },
  });

  const yuki = await prisma.member.create({
    data: {
      email: 'yuki@example.com',
      name: 'Yuki Tanaka',
      avatarUrl: 'https://i.pravatar.cc/150?img=5',
      bio: 'Product designer and storyteller',
      joinedAt: new Date('2023-06-10'),
    },
  });

  console.log('✅ Created members');

  // Create legacy profiles
  await prisma.legacyProfile.create({
    data: {
      memberId: sarah.id,
      tagline: 'From solo founder to community catalyst',
      summaryMarkdown: `
Sarah joined our community as a solo founder struggling with isolation. Through mentorship and collaboration,
she transformed into one of our most active community builders, now mentoring 15+ new members.

**Key Impact:**
- Built the peer mentorship program
- Organized 12+ community events
- Helped 50+ members find their path
      `,
      visibility: Visibility.PUBLIC,
    },
  });

  await prisma.legacyProfile.create({
    data: {
      memberId: marcus.id,
      tagline: 'Teaching the next generation of builders',
      summaryMarkdown: `
Marcus brought deep technical expertise and a passion for education. His contributions include
leading workshops, creating learning resources, and establishing our technical mentorship track.

**Contributions:**
- Created 25+ technical tutorials
- Mentored 30+ developers
- Built open-source learning platform
      `,
      visibility: Visibility.PUBLIC,
    },
  });

  await prisma.legacyProfile.create({
    data: {
      memberId: yuki.id,
      tagline: 'Crafting stories that inspire action',
      summaryMarkdown: `
Yuki transformed our approach to storytelling and member engagement through thoughtful design
and narrative. Their work has made our community's impact visible and inspiring.

**Achievements:**
- Redesigned member showcase
- Created storytelling framework
- Documented 40+ member journeys
      `,
      visibility: Visibility.COMMUNITY,
    },
  });

  console.log('✅ Created legacy profiles');

  // Create legacy items for Sarah
  const sarahItem1 = await prisma.legacyItem.create({
    data: {
      memberId: sarah.id,
      title: 'Finding my people',
      type: ItemType.TESTIMONY,
      bodyMarkdown: `
When I first joined, I felt completely alone in my journey. The warmth and genuine support
I received changed everything. Within weeks, I went from feeling isolated to feeling like
I had found my tribe.

This community didn't just give me connections—it gave me confidence and clarity.
      `,
      tagsJson: JSON.stringify(['community', 'belonging', 'transformation']),
      visibility: Visibility.PUBLIC,
    },
  });

  const sarahItem2 = await prisma.legacyItem.create({
    data: {
      memberId: sarah.id,
      title: 'Launched peer mentorship program',
      type: ItemType.ACHIEVEMENT,
      bodyMarkdown: `
After experiencing the power of mentorship firsthand, I designed and launched our peer
mentorship program. In its first year:

- Matched 50+ mentor-mentee pairs
- Achieved 95% satisfaction rate
- Created sustainable matching algorithm
- Developed mentorship best practices guide

This program has become a cornerstone of our community's growth.
      `,
      tagsJson: JSON.stringify(['mentorship', 'leadership', 'program-building']),
      sourceRefJson: JSON.stringify({
        type: 'document',
        url: 'https://docs.example.com/mentorship-program',
        title: 'Mentorship Program Guide'
      }),
      visibility: Visibility.PUBLIC,
    },
  });

  // Create legacy items for Marcus
  const marcusItem1 = await prisma.legacyItem.create({
    data: {
      memberId: marcus.id,
      title: 'The day I chose teaching over titles',
      type: ItemType.STORY,
      bodyMarkdown: `
I had a choice: pursue a VP role at a tech giant, or stay committed to teaching.
I chose teaching. Not because it was easy, but because impact matters more than titles.

Three years later, I've taught 500+ students, many of whom are now leading their own teams.
That's the kind of compound interest that matters.
      `,
      tagsJson: JSON.stringify(['teaching', 'impact', 'values']),
      visibility: Visibility.PUBLIC,
    },
  });

  const marcusItem2 = await prisma.legacyItem.create({
    data: {
      memberId: marcus.id,
      title: 'Open source learning platform',
      type: ItemType.ARTIFACT,
      bodyMarkdown: `
Built and open-sourced a complete learning platform that's now used by 5 communities
and 1000+ learners worldwide.

**Tech Stack:** Next.js, PostgreSQL, Prisma, Tailwind
**Features:** Progress tracking, peer reviews, project showcases
**Impact:** 10,000+ hours of learning delivered
      `,
      tagsJson: JSON.stringify(['open-source', 'education', 'platform']),
      sourceRefJson: JSON.stringify({
        type: 'github',
        url: 'https://github.com/example/learning-platform',
        title: 'Community Learning Platform',
        stars: 450
      }),
      visibility: Visibility.PUBLIC,
    },
  });

  // Create legacy items for Yuki
  const yukiItem1 = await prisma.legacyItem.create({
    data: {
      memberId: yuki.id,
      title: 'Stories give data meaning',
      type: ItemType.TESTIMONY,
      bodyMarkdown: `
We had all the metrics showing our impact, but members weren't connecting with them.
Then we started telling stories. Real stories from real people.

Engagement tripled. Not because the impact changed, but because people could finally see it.
Numbers inform, but stories inspire.
      `,
      tagsJson: JSON.stringify(['storytelling', 'engagement', 'design']),
      visibility: Visibility.COMMUNITY,
    },
  });

  const yukiItem2 = await prisma.legacyItem.create({
    data: {
      memberId: yuki.id,
      title: 'Community showcase redesign',
      type: ItemType.ACHIEVEMENT,
      bodyMarkdown: `
Led complete redesign of how we showcase member achievements and stories.

**Before:** Static list of names and dates
**After:** Interactive timeline with rich media, searchable by impact area, filterable by year

**Results:**
- 300% increase in profile views
- Members spending 5x longer exploring stories
- 10+ members now contributing their own stories monthly
      `,
      tagsJson: JSON.stringify(['design', 'ux', 'community']),
      visibility: Visibility.PUBLIC,
    },
  });

  console.log('✅ Created legacy items');

  // Create highlight collections
  const foundingCollection = await prisma.highlightCollection.create({
    data: {
      title: 'Founding Members Stories',
      descriptionMarkdown: `
Our founding members took a leap of faith to join an early-stage community.
Their stories of transformation and impact set the foundation for everything we've built.

These are the pioneers who proved that authentic community can change lives.
      `,
      visibility: Visibility.PUBLIC,
    },
  });

  const achievementsCollection = await prisma.highlightCollection.create({
    data: {
      title: 'Year One Achievements',
      descriptionMarkdown: `
In our first year, members accomplished extraordinary things. From launching programs
to building platforms to transforming lives—these achievements showcase what's possible
when talented people support each other.
      `,
      visibility: Visibility.PUBLIC,
    },
  });

  const transformationCollection = await prisma.highlightCollection.create({
    data: {
      title: 'Transformation Journeys',
      descriptionMarkdown: `
The most powerful aspect of community is transformation. These stories show the before,
during, and after—the real, messy, beautiful journey of growth.
      `,
      visibility: Visibility.COMMUNITY,
    },
  });

  console.log('✅ Created collections');

  // Add items to collections
  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: foundingCollection.id,
      legacyItemId: sarahItem1.id,
      orderIndex: 0,
      note: 'Sarah was one of our first 10 members',
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: foundingCollection.id,
      legacyItemId: marcusItem1.id,
      orderIndex: 1,
      note: 'Marcus brought credibility and teaching excellence',
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: achievementsCollection.id,
      legacyItemId: sarahItem2.id,
      orderIndex: 0,
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: achievementsCollection.id,
      legacyItemId: marcusItem2.id,
      orderIndex: 1,
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: achievementsCollection.id,
      legacyItemId: yukiItem2.id,
      orderIndex: 2,
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: transformationCollection.id,
      legacyItemId: sarahItem1.id,
      orderIndex: 0,
    },
  });

  await prisma.highlightCollectionItem.create({
    data: {
      collectionId: transformationCollection.id,
      legacyItemId: yukiItem1.id,
      orderIndex: 1,
    },
  });

  console.log('✅ Added items to collections');

  console.log('🎉 Seed completed successfully!');
  console.log(`
📊 Summary:
  - Members: 3
  - Legacy Profiles: 3
  - Legacy Items: 6
  - Collections: 3
  - Collection Items: 7
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
