#!/usr/bin/env node
/**
 * Legacy Archive Vault CLI
 *
 * Command-line interface for administrative tasks and utilities.
 */

import { Command } from 'commander';
import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';

const program = new Command();

program
  .name('legacy-vault')
  .description('Legacy Archive Vault CLI')
  .version('0.1.0');

// ============================================================================
// MEMBER COMMANDS
// ============================================================================

const memberCmd = program.command('member').description('Member management commands');

memberCmd
  .command('create')
  .description('Create a new member')
  .requiredOption('-e, --email <email>', 'Member email')
  .requiredOption('-n, --name <name>', 'Member name')
  .option('-u, --username <username>', 'Username')
  .option('-b, --bio <bio>', 'Bio')
  .action(async (options) => {
    try {
      const member = await prisma.member.create({
        data: {
          email: options.email,
          name: options.name,
          username: options.username,
          bio: options.bio,
        },
      });

      console.log('✅ Member created successfully');
      console.log(JSON.stringify(member, null, 2));
    } catch (error) {
      console.error('❌ Error creating member:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

memberCmd
  .command('list')
  .description('List all members')
  .option('-s, --status <status>', 'Filter by status')
  .option('-l, --limit <limit>', 'Limit results', '10')
  .action(async (options) => {
    try {
      const members = await prisma.member.findMany({
        where: options.status ? { status: options.status } : undefined,
        take: parseInt(options.limit),
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          status: true,
          joinedAt: true,
        },
      });

      console.log(`Found ${members.length} members:\n`);
      members.forEach((member) => {
        console.log(`${member.name} <${member.email}>`);
        console.log(`  ID: ${member.id}`);
        console.log(`  Username: ${member.username || 'N/A'}`);
        console.log(`  Status: ${member.status}`);
        console.log(`  Joined: ${member.joinedAt.toISOString()}\n`);
      });
    } catch (error) {
      console.error('❌ Error listing members:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// ITEM COMMANDS
// ============================================================================

const itemCmd = program.command('item').description('Legacy item management');

itemCmd
  .command('stats')
  .description('Show item statistics')
  .action(async () => {
    try {
      const total = await prisma.legacyItem.count();
      const byType = await prisma.legacyItem.groupBy({
        by: ['type'],
        _count: true,
      });
      const byStatus = await prisma.legacyItem.groupBy({
        by: ['status'],
        _count: true,
      });

      console.log('📊 Legacy Item Statistics\n');
      console.log(`Total Items: ${total}\n`);

      console.log('By Type:');
      byType.forEach((group) => {
        console.log(`  ${group.type}: ${group._count}`);
      });

      console.log('\nBy Status:');
      byStatus.forEach((group) => {
        console.log(`  ${group.status}: ${group._count}`);
      });
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

itemCmd
  .command('publish <itemId>')
  .description('Publish a legacy item')
  .action(async (itemId) => {
    try {
      const item = await prisma.legacyItem.update({
        where: { id: itemId },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
        },
      });

      console.log('✅ Item published successfully');
      console.log(`Title: ${item.title}`);
      console.log(`Slug: ${item.slug}`);
      console.log(`Published at: ${item.publishedAt}`);
    } catch (error) {
      console.error('❌ Error publishing item:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// COLLECTION COMMANDS
// ============================================================================

const collectionCmd = program
  .command('collection')
  .description('Collection management');

collectionCmd
  .command('list')
  .description('List all collections')
  .option('-s, --status <status>', 'Filter by status')
  .action(async (options) => {
    try {
      const collections = await prisma.highlightCollection.findMany({
        where: options.status ? { status: options.status } : undefined,
        include: {
          _count: {
            select: { items: true },
          },
        },
      });

      console.log(`Found ${collections.length} collections:\n`);
      collections.forEach((coll) => {
        console.log(`${coll.title}`);
        console.log(`  ID: ${coll.id}`);
        console.log(`  Slug: ${coll.slug}`);
        console.log(`  Status: ${coll.status}`);
        console.log(`  Items: ${coll._count.items}`);
        console.log(`  Created: ${coll.createdAt.toISOString()}\n`);
      });
    } catch (error) {
      console.error('❌ Error listing collections:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// TAG COMMANDS
// ============================================================================

const tagCmd = program.command('tag').description('Tag management');

tagCmd
  .command('create')
  .description('Create a new tag')
  .requiredOption('-n, --name <name>', 'Tag name')
  .option('-d, --description <description>', 'Tag description')
  .option('-c, --color <color>', 'Tag color (hex)')
  .action(async (options) => {
    try {
      const slug = options.name.toLowerCase().replace(/\s+/g, '-');

      const tag = await prisma.tag.create({
        data: {
          name: options.name,
          slug,
          description: options.description,
          color: options.color,
        },
      });

      console.log('✅ Tag created successfully');
      console.log(JSON.stringify(tag, null, 2));
    } catch (error) {
      console.error('❌ Error creating tag:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

tagCmd
  .command('list')
  .description('List all tags')
  .option('--popular', 'Show most popular tags')
  .option('-l, --limit <limit>', 'Limit results', '20')
  .action(async (options) => {
    try {
      const tags = await prisma.tag.findMany({
        take: parseInt(options.limit),
        orderBy: options.popular ? { useCount: 'desc' } : { name: 'asc' },
      });

      console.log(`Found ${tags.length} tags:\n`);
      tags.forEach((tag) => {
        console.log(`${tag.name} (${tag.slug})`);
        console.log(`  Use count: ${tag.useCount}`);
        if (tag.color) console.log(`  Color: ${tag.color}`);
        if (tag.description) console.log(`  Description: ${tag.description}`);
        console.log();
      });
    } catch (error) {
      console.error('❌ Error listing tags:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// ANALYTICS COMMANDS
// ============================================================================

const analyticsCmd = program.command('analytics').description('Analytics and reports');

analyticsCmd
  .command('report')
  .description('Generate summary report')
  .action(async () => {
    try {
      const memberCount = await prisma.member.count();
      const activeMembers = await prisma.member.count({
        where: { status: 'ACTIVE' },
      });
      const itemCount = await prisma.legacyItem.count();
      const publishedItems = await prisma.legacyItem.count({
        where: { status: 'PUBLISHED' },
      });
      const collectionCount = await prisma.highlightCollection.count();
      const commentCount = await prisma.comment.count();
      const reactionCount = await prisma.reaction.count();
      const endorsementCount = await prisma.endorsement.count();

      console.log('═══════════════════════════════════════');
      console.log('   LEGACY ARCHIVE VAULT REPORT');
      console.log('═══════════════════════════════════════\n');

      console.log('👥 MEMBERS');
      console.log(`   Total: ${memberCount}`);
      console.log(`   Active: ${activeMembers}\n`);

      console.log('📝 LEGACY ITEMS');
      console.log(`   Total: ${itemCount}`);
      console.log(`   Published: ${publishedItems}\n`);

      console.log('📚 COLLECTIONS');
      console.log(`   Total: ${collectionCount}\n`);

      console.log('💬 ENGAGEMENT');
      console.log(`   Comments: ${commentCount}`);
      console.log(`   Reactions: ${reactionCount}`);
      console.log(`   Endorsements: ${endorsementCount}\n`);

      console.log('═══════════════════════════════════════');
    } catch (error) {
      console.error('❌ Error generating report:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// DATABASE COMMANDS
// ============================================================================

const dbCmd = program.command('db').description('Database utilities');

dbCmd
  .command('anonymize')
  .description('Anonymize member data for testing')
  .option('--confirm', 'Confirm anonymization')
  .action(async (options) => {
    if (!options.confirm) {
      console.log('⚠️  This will anonymize all member data!');
      console.log('Run with --confirm to proceed');
      return;
    }

    try {
      const members = await prisma.member.findMany();

      for (let i = 0; i < members.length; i++) {
        await prisma.member.update({
          where: { id: members[i].id },
          data: {
            email: `member${i + 1}@example.com`,
            name: `Member ${i + 1}`,
            username: `member${i + 1}`,
            bio: 'Anonymized member',
            avatarUrl: `https://i.pravatar.cc/150?img=${i + 1}`,
          },
        });
      }

      console.log(`✅ Anonymized ${members.length} members`);
    } catch (error) {
      console.error('❌ Error anonymizing data:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

// ============================================================================
// EXECUTE
// ============================================================================

program.parse();
