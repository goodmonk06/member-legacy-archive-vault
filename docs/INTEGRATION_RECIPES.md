# Integration Recipes

This document provides practical recipes for integrating the Legacy Archive Vault with other systems in your community/civilization OS ecosystem.

## Table of Contents

1. [Authentication Integration](#authentication-integration)
2. [Notification Systems](#notification-systems)
3. [File Storage](#file-storage)
4. [Search Integration](#search-integration)
5. [Analytics & Tracking](#analytics--tracking)
6. [AI Services](#ai-services)
7. [Member Growth Timeline](#member-growth-timeline)
8. [Wisdom Snippets](#wisdom-snippets)
9. [Event-Driven Architecture](#event-driven-architecture)
10. [Webhooks](#webhooks)

---

## Authentication Integration

### With NextAuth.js

```typescript
// src/lib/auth.ts
import NextAuth from 'next-auth';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './prisma';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    // Your providers here
  ],
  callbacks: {
    async session({ session, user }) {
      // Add member ID to session
      if (session.user) {
        const member = await prisma.member.findUnique({
          where: { email: user.email },
          select: { id: true, roles: true },
        });
        session.user.id = member?.id;
        session.user.roles = member?.roles.map((r) => r.role.slug);
      }
      return session;
    },
  },
});
```

### Permission Checking

```typescript
// src/lib/permissions.ts
import { prisma } from './prisma';

export async function canViewItem(memberId: string, itemId: string): Promise<boolean> {
  const item = await prisma.legacyItem.findUnique({
    where: { id: itemId },
    include: { member: true },
  });

  if (!item) return false;

  // Public items are visible to everyone
  if (item.visibility === 'PUBLIC') return true;

  // Owner can always view
  if (item.memberId === memberId) return true;

  // Check for explicit access grant
  const grant = await prisma.accessGrant.findFirst({
    where: {
      resourceType: 'LegacyItem',
      resourceId: itemId,
      grantedToId: memberId,
      revokedAt: null,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });

  return !!grant;
}
```

---

## Notification Systems

### Email Notifications (with Resend)

```typescript
// src/lib/adapters/resend-notification.ts
import { Resend } from 'resend';
import { INotificationAdapter, NotificationMessage } from './index';

export class ResendNotificationAdapter implements INotificationAdapter {
  private resend: Resend;

  constructor(apiKey: string) {
    this.resend = new Resend(apiKey);
  }

  async send(message: NotificationMessage): Promise<void> {
    await this.resend.emails.send({
      from: 'Legacy Vault <notifications@yourapp.com>',
      to: Array.isArray(message.to) ? message.to : [message.to],
      subject: message.subject || 'Notification',
      html: message.html || message.body,
    });
  }

  async sendBulk(messages: NotificationMessage[]): Promise<void> {
    await Promise.all(messages.map((msg) => this.send(msg)));
  }

  async verify(): Promise<boolean> {
    try {
      await this.resend.domains.list();
      return true;
    } catch {
      return false;
    }
  }
}
```

### Slack Notifications

```typescript
// src/lib/adapters/slack-notification.ts
import { WebClient } from '@slack/web-api';
import { INotificationAdapter, NotificationMessage } from './index';

export class SlackNotificationAdapter implements INotificationAdapter {
  private client: WebClient;
  private defaultChannel: string;

  constructor(token: string, defaultChannel = '#general') {
    this.client = new WebClient(token);
    this.defaultChannel = defaultChannel;
  }

  async send(message: NotificationMessage): Promise<void> {
    const channel = message.metadata?.channel || this.defaultChannel;

    await this.client.chat.postMessage({
      channel,
      text: message.body,
      blocks: message.metadata?.blocks,
    });
  }

  async sendBulk(messages: NotificationMessage[]): Promise<void> {
    await Promise.all(messages.map((msg) => this.send(msg)));
  }

  async verify(): Promise<boolean> {
    try {
      await this.client.auth.test();
      return true;
    } catch {
      return false;
    }
  }
}
```

---

## File Storage

### AWS S3 Integration

```typescript
// src/lib/adapters/s3-storage.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { IStorageAdapter, UploadOptions, StorageObject } from './index';

export class S3StorageAdapter implements IStorageAdapter {
  private client: S3Client;
  private bucket: string;

  constructor(bucket: string, region: string) {
    this.client = new S3Client({ region });
    this.bucket = bucket;
  }

  async upload(buffer: Buffer, options: UploadOptions): Promise<StorageObject> {
    const key = `${options.folder || 'uploads'}/${Date.now()}-${options.filename}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: options.contentType,
        Metadata: options.metadata,
        ACL: options.isPublic ? 'public-read' : 'private',
      })
    );

    return {
      key,
      url: `https://${this.bucket}.s3.amazonaws.com/${key}`,
      publicUrl: options.isPublic
        ? `https://${this.bucket}.s3.amazonaws.com/${key}`
        : undefined,
      size: buffer.length,
      contentType: options.contentType,
      uploadedAt: new Date(),
    };
  }

  async download(key: string): Promise<Buffer> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );

    const stream = response.Body as any;
    const chunks: Uint8Array[] = [];

    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  async getSignedUrl(key: string, expiresIn: number): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    return await getSignedUrl(this.client, command, { expiresIn });
  }

  async list(folder: string): Promise<StorageObject[]> {
    const response = await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: folder,
      })
    );

    return (
      response.Contents?.map((obj) => ({
        key: obj.Key!,
        url: `https://${this.bucket}.s3.amazonaws.com/${obj.Key}`,
        size: obj.Size || 0,
        uploadedAt: obj.LastModified || new Date(),
      })) || []
    );
  }
}
```

---

## Search Integration

### Algolia Integration

```typescript
// src/lib/adapters/algolia-search.ts
import algoliasearch from 'algoliasearch';
import {
  ISearchAdapter,
  SearchDocument,
  SearchQuery,
  SearchResponse,
} from './index';

export class AlgoliaSearchAdapter implements ISearchAdapter {
  private client: any;
  private index: any;

  constructor(appId: string, apiKey: string, indexName: string) {
    this.client = algoliasearch(appId, apiKey);
    this.index = this.client.initIndex(indexName);
  }

  async index(document: SearchDocument): Promise<void> {
    await this.index.saveObject({
      objectID: document.id,
      ...document,
    });
  }

  async indexBulk(documents: SearchDocument[]): Promise<void> {
    await this.index.saveObjects(
      documents.map((doc) => ({
        objectID: doc.id,
        ...doc,
      }))
    );
  }

  async remove(id: string): Promise<void> {
    await this.index.deleteObject(id);
  }

  async search(query: SearchQuery): Promise<SearchResponse> {
    const start = Date.now();

    const result = await this.index.search(query.q, {
      filters: this.buildFilters(query),
      hitsPerPage: query.limit || 10,
      page: query.offset ? Math.floor(query.offset / (query.limit || 10)) : 0,
    });

    return {
      results: result.hits.map((hit: any) => ({
        id: hit.objectID,
        type: hit.type,
        score: hit._score || 1,
        highlights: hit._highlightResult,
        document: hit,
      })),
      total: result.nbHits,
      took: Date.now() - start,
      facets: result.facets,
    };
  }

  async suggest(partial: string, limit = 5): Promise<string[]> {
    const result = await this.index.search(partial, {
      hitsPerPage: limit,
    });

    return result.hits.map((hit: any) => hit.title);
  }

  async clear(): Promise<void> {
    await this.index.clearObjects();
  }

  private buildFilters(query: SearchQuery): string {
    const filters: string[] = [];

    if (query.type) filters.push(`type:${query.type}`);
    if (query.author) filters.push(`author:${query.author}`);
    if (query.tags) {
      filters.push(`(${query.tags.map((t) => `tags:${t}`).join(' OR ')})`);
    }
    if (query.dateFrom) {
      filters.push(`createdAt >= ${query.dateFrom.getTime()}`);
    }
    if (query.dateTo) {
      filters.push(`createdAt <= ${query.dateTo.getTime()}`);
    }

    return filters.join(' AND ');
  }
}
```

---

## Analytics & Tracking

### Segment Integration

```typescript
// src/lib/adapters/segment-analytics.ts
import Analytics from 'analytics-node';
import { IAnalyticsAdapter, AnalyticsEvent } from './index';

export class SegmentAnalyticsAdapter implements IAnalyticsAdapter {
  private analytics: Analytics;

  constructor(writeKey: string) {
    this.analytics = new Analytics(writeKey);
  }

  async track(event: AnalyticsEvent): Promise<void> {
    this.analytics.track({
      userId: event.userId,
      event: event.name,
      properties: event.properties,
      timestamp: event.timestamp,
    });
  }

  async identify(userId: string, traits: Record<string, any>): Promise<void> {
    this.analytics.identify({
      userId,
      traits,
    });
  }

  async page(
    userId: string,
    pageName: string,
    properties?: Record<string, any>
  ): Promise<void> {
    this.analytics.page({
      userId,
      name: pageName,
      properties,
    });
  }

  async flush(): Promise<void> {
    await this.analytics.flush();
  }
}
```

---

## AI Services

### OpenAI Integration

```typescript
// src/lib/adapters/openai-ai.ts
import OpenAI from 'openai';
import {
  IAIAdapter,
  SummarizationRequest,
  TaggingRequest,
  SentimentAnalysisRequest,
  SentimentResult,
} from './index';

export class OpenAIAdapter implements IAIAdapter {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  async summarize(request: SummarizationRequest): Promise<string> {
    const systemPrompt =
      request.style === 'bullet-points'
        ? 'Summarize the following text as bullet points.'
        : request.style === 'detailed'
        ? 'Provide a detailed summary of the following text.'
        : 'Provide a concise summary of the following text.';

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: request.text },
      ],
      max_tokens: request.maxLength || 150,
    });

    return response.choices[0].message.content || '';
  }

  async extractTags(request: TaggingRequest): Promise<string[]> {
    const prompt = `Extract ${
      request.maxTags || 5
    } relevant tags from the following text. Return only the tags as a JSON array.${
      request.existingTags
        ? ` Consider these existing tags: ${request.existingTags.join(', ')}`
        : ''
    }
Text: ${request.text}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result.tags || [];
  }

  async analyzeSentiment(
    request: SentimentAnalysisRequest
  ): Promise<SentimentResult> {
    const prompt = `Analyze the sentiment of the following text and return a JSON object with:
- score: a number between -1 (very negative) and 1 (very positive)
- sentiment: "negative", "neutral", or "positive"
- confidence: a number between 0 and 1

Text: ${request.text}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  async generateTitle(content: string): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Generate a compelling title for the following content.',
        },
        { role: 'user', content },
      ],
      max_tokens: 20,
    });

    return response.choices[0].message.content || '';
  }

  async generateExcerpt(content: string, maxLength = 200): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `Generate a ${maxLength}-character excerpt from the following content.`,
        },
        { role: 'user', content },
      ],
      max_tokens: Math.ceil(maxLength / 4),
    });

    return response.choices[0].message.content || '';
  }
}
```

---

## Member Growth Timeline

### Syncing with Growth Timeline System

```typescript
// src/lib/integrations/growth-timeline.ts
import { eventBus } from '../events/event-bus';
import { LegacyItemPublishedEvent } from '../events/types';

// When a legacy item is published, sync it to the growth timeline
eventBus.on('legacy_item.published', async (event: LegacyItemPublishedEvent) => {
  // Call growth timeline API
  await fetch('https://growth-timeline-api.example.com/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      memberId: event.data.memberId,
      type: 'legacy_item_published',
      title: event.data.title,
      url: `/members/${event.data.memberId}/legacy#${event.data.slug}`,
      timestamp: event.timestamp,
    }),
  });
});
```

---

## Wisdom Snippets

### Extracting Wisdom from Legacy Items

```typescript
// src/lib/integrations/wisdom-snippets.ts
import { prisma } from '../prisma';
import { eventBus } from '../events/event-bus';
import { LegacyItemPublishedEvent } from '../events/types';

eventBus.on('legacy_item.published', async (event: LegacyItemPublishedEvent) => {
  const item = await prisma.legacyItem.findUnique({
    where: { id: event.data.itemId },
    include: { comments: { where: { isHighlighted: true } } },
  });

  if (!item) return;

  // Extract key quotes/wisdom
  // This could use AI to identify impactful passages
  const wisdom = extractWisdom(item.bodyMarkdown);

  // Send to wisdom snippets system
  for (const snippet of wisdom) {
    await fetch('https://wisdom-api.example.com/snippets', {
      method: 'POST',
      body: JSON.stringify({
        memberId: event.data.memberId,
        text: snippet,
        sourceType: 'legacy_item',
        sourceId: event.data.itemId,
        sourceUrl: `/members/${event.data.memberId}/legacy#${event.data.slug}`,
      }),
    });
  }
});

function extractWisdom(markdown: string): string[] {
  // Implement wisdom extraction logic
  // Could use AI, or look for specific patterns
  return [];
}
```

---

## Event-Driven Architecture

### Publishing Events to External Message Queue

```typescript
// src/lib/adapters/rabbitmq-events.ts
import amqp from 'amqplib';
import { eventBus } from '../events/event-bus';

export async function setupEventForwarding(rabbitmqUrl: string) {
  const connection = await amqp.connect(rabbitmqUrl);
  const channel = await connection.createChannel();

  const exchange = 'legacy-vault-events';
  await channel.assertExchange(exchange, 'topic', { durable: true });

  // Forward all events to RabbitMQ
  eventBus.onAny(async (event) => {
    const routingKey = event.type.replace('.', '-');
    channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(event)), {
      persistent: true,
    });
  });
}
```

---

## Webhooks

### Outbound Webhooks

```typescript
// src/lib/webhooks.ts
import { prisma } from './prisma';
import { eventBus } from './events/event-bus';

export async function setupWebhooks() {
  // Get all registered webhooks
  const webhooks = await prisma.webhook.findMany({
    where: { enabled: true },
  });

  for (const webhook of webhooks) {
    // Register handler for webhook's event types
    const eventTypes = JSON.parse(webhook.eventTypes);

    for (const eventType of eventTypes) {
      eventBus.on(eventType, async (event) => {
        try {
          await fetch(webhook.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Webhook-Signature': generateSignature(event, webhook.secret),
            },
            body: JSON.stringify(event),
          });
        } catch (error) {
          logger.error({ error, webhookId: webhook.id }, 'Webhook delivery failed');
        }
      });
    }
  }
}

function generateSignature(event: any, secret: string): string {
  const crypto = require('crypto');
  return crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(event))
    .digest('hex');
}
```

---

## Best Practices

1. **Always use adapters** - Never hard-code external service calls. Use adapter interfaces.

2. **Event-driven integration** - Subscribe to events rather than modifying core code.

3. **Graceful degradation** - If an external service is down, log the error but don't break the user experience.

4. **Async processing** - Use background jobs for heavy integrations (search indexing, AI processing).

5. **Rate limiting** - Implement rate limiting for external API calls.

6. **Monitoring** - Track integration health with metrics and alerts.

7. **Testing** - Use stub adapters in tests to avoid hitting real external services.

8. **Configuration** - Make all integration endpoints and credentials configurable via environment variables.
