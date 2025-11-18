/**
 * Stub implementations of adapters for development/testing
 */

import { logger } from '../logger';
import {
  INotificationAdapter,
  NotificationMessage,
  IStorageAdapter,
  UploadOptions,
  StorageObject,
  ISearchAdapter,
  SearchDocument,
  SearchQuery,
  SearchResponse,
  IAnalyticsAdapter,
  AnalyticsEvent,
  IAIAdapter,
  SummarizationRequest,
  TaggingRequest,
  SentimentAnalysisRequest,
  SentimentResult,
  IMetricsAdapter,
} from './index';

// ============================================================================
// CONSOLE NOTIFICATION ADAPTER (logs to console)
// ============================================================================

export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(message: NotificationMessage): Promise<void> {
    logger.info({ message }, '[Notification] Would send notification');
    console.log('==== NOTIFICATION ====');
    console.log(`To: ${Array.isArray(message.to) ? message.to.join(', ') : message.to}`);
    if (message.subject) console.log(`Subject: ${message.subject}`);
    console.log(`Body:\n${message.body}`);
    console.log('======================');
  }

  async sendBulk(messages: NotificationMessage[]): Promise<void> {
    logger.info({ count: messages.length }, '[Notification] Would send bulk notifications');
    for (const message of messages) {
      await this.send(message);
    }
  }

  async verify(): Promise<boolean> {
    return true;
  }
}

// ============================================================================
// IN-MEMORY STORAGE ADAPTER
// ============================================================================

export class InMemoryStorageAdapter implements IStorageAdapter {
  private storage: Map<string, { buffer: Buffer; metadata: StorageObject }> = new Map();

  async upload(buffer: Buffer, options: UploadOptions): Promise<StorageObject> {
    const key = `${options.folder || 'uploads'}/${Date.now()}-${options.filename}`;
    const obj: StorageObject = {
      key,
      url: `/storage/${key}`,
      publicUrl: options.isPublic ? `/public/storage/${key}` : undefined,
      size: buffer.length,
      contentType: options.contentType,
      uploadedAt: new Date(),
    };

    this.storage.set(key, { buffer, metadata: obj });
    logger.info({ key, size: buffer.length }, '[Storage] File uploaded');
    return obj;
  }

  async download(key: string): Promise<Buffer> {
    const item = this.storage.get(key);
    if (!item) {
      throw new Error(`File not found: ${key}`);
    }
    return item.buffer;
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key);
    logger.info({ key }, '[Storage] File deleted');
  }

  async getSignedUrl(key: string, expiresIn: number): Promise<string> {
    return `/storage/signed/${key}?expires=${Date.now() + expiresIn * 1000}`;
  }

  async list(folder: string): Promise<StorageObject[]> {
    const results: StorageObject[] = [];
    for (const [key, { metadata }] of this.storage.entries()) {
      if (key.startsWith(folder)) {
        results.push(metadata);
      }
    }
    return results;
  }
}

// ============================================================================
// IN-MEMORY SEARCH ADAPTER (simple text search)
// ============================================================================

export class InMemorySearchAdapter implements ISearchAdapter {
  private documents: Map<string, SearchDocument> = new Map();

  async index(document: SearchDocument): Promise<void> {
    this.documents.set(document.id, document);
    logger.debug({ id: document.id, type: document.type }, '[Search] Document indexed');
  }

  async indexBulk(documents: SearchDocument[]): Promise<void> {
    for (const doc of documents) {
      await this.index(doc);
    }
  }

  async remove(id: string): Promise<void> {
    this.documents.delete(id);
    logger.debug({ id }, '[Search] Document removed');
  }

  async search(query: SearchQuery): Promise<SearchResponse> {
    const start = Date.now();
    const searchTerm = query.q.toLowerCase();
    const results: any[] = [];

    for (const doc of this.documents.values()) {
      // Type filter
      if (query.type && doc.type !== query.type) continue;

      // Author filter
      if (query.author && doc.author !== query.author) continue;

      // Tag filter
      if (query.tags && query.tags.length > 0) {
        const hasTag = query.tags.some((tag) => doc.tags?.includes(tag));
        if (!hasTag) continue;
      }

      // Date filter
      if (query.dateFrom && doc.createdAt < query.dateFrom) continue;
      if (query.dateTo && doc.createdAt > query.dateTo) continue;

      // Text search (simple contains)
      const titleMatch = doc.title.toLowerCase().includes(searchTerm);
      const contentMatch = doc.content.toLowerCase().includes(searchTerm);

      if (titleMatch || contentMatch) {
        results.push({
          id: doc.id,
          type: doc.type,
          score: titleMatch ? 1.0 : 0.5,
          document: doc,
        });
      }
    }

    // Sort by score
    results.sort((a, b) => b.score - a.score);

    // Pagination
    const offset = query.offset || 0;
    const limit = query.limit || 10;
    const paginatedResults = results.slice(offset, offset + limit);

    return {
      results: paginatedResults,
      total: results.length,
      took: Date.now() - start,
    };
  }

  async suggest(partial: string, limit = 5): Promise<string[]> {
    const suggestions = new Set<string>();
    const lowerPartial = partial.toLowerCase();

    for (const doc of this.documents.values()) {
      // Suggest from titles
      if (doc.title.toLowerCase().includes(lowerPartial)) {
        suggestions.add(doc.title);
      }

      // Suggest from tags
      doc.tags?.forEach((tag) => {
        if (tag.toLowerCase().includes(lowerPartial)) {
          suggestions.add(tag);
        }
      });

      if (suggestions.size >= limit) break;
    }

    return Array.from(suggestions).slice(0, limit);
  }

  async clear(): Promise<void> {
    this.documents.clear();
    logger.info('[Search] Index cleared');
  }
}

// ============================================================================
// CONSOLE ANALYTICS ADAPTER
// ============================================================================

export class ConsoleAnalyticsAdapter implements IAnalyticsAdapter {
  async track(event: AnalyticsEvent): Promise<void> {
    logger.info(
      {
        event: event.name,
        userId: event.userId,
        properties: event.properties,
      },
      '[Analytics] Event tracked'
    );
  }

  async identify(userId: string, traits: Record<string, any>): Promise<void> {
    logger.info({ userId, traits }, '[Analytics] User identified');
  }

  async page(
    userId: string,
    pageName: string,
    properties?: Record<string, any>
  ): Promise<void> {
    logger.info({ userId, pageName, properties }, '[Analytics] Page view tracked');
  }

  async flush(): Promise<void> {
    logger.debug('[Analytics] Flushed');
  }
}

// ============================================================================
// STUB AI ADAPTER (returns placeholder responses)
// ============================================================================

export class StubAIAdapter implements IAIAdapter {
  async summarize(request: SummarizationRequest): Promise<string> {
    const words = request.text.split(' ');
    const maxWords = request.maxLength || 50;
    const summary = words.slice(0, maxWords).join(' ');
    return summary + (words.length > maxWords ? '...' : '');
  }

  async extractTags(request: TaggingRequest): Promise<string[]> {
    // Simple word frequency approach
    const words = request.text.toLowerCase().match(/\b\w+\b/g) || [];
    const frequency = new Map<string, number>();

    for (const word of words) {
      if (word.length > 3) {
        // Skip short words
        frequency.set(word, (frequency.get(word) || 0) + 1);
      }
    }

    const sorted = Array.from(frequency.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([word]) => word)
      .slice(0, request.maxTags || 5);

    return sorted;
  }

  async analyzeSentiment(request: SentimentAnalysisRequest): Promise<SentimentResult> {
    // Simple sentiment analysis based on keywords
    const text = request.text.toLowerCase();
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'love'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'poor', 'worst'];

    let score = 0;
    positiveWords.forEach((word) => {
      if (text.includes(word)) score += 0.2;
    });
    negativeWords.forEach((word) => {
      if (text.includes(word)) score -= 0.2;
    });

    score = Math.max(-1, Math.min(1, score));

    let sentiment: 'negative' | 'neutral' | 'positive' = 'neutral';
    if (score > 0.2) sentiment = 'positive';
    else if (score < -0.2) sentiment = 'negative';

    return {
      score,
      sentiment,
      confidence: 0.7,
    };
  }

  async generateTitle(content: string): Promise<string> {
    const firstSentence = content.split(/[.!?]/)[0];
    const words = firstSentence.split(' ').slice(0, 8);
    return words.join(' ');
  }

  async generateExcerpt(content: string, maxLength = 200): Promise<string> {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  }
}

// ============================================================================
// CONSOLE METRICS ADAPTER
// ============================================================================

export class ConsoleMetricsAdapter implements IMetricsAdapter {
  async gauge(
    name: string,
    value: number,
    tags?: Record<string, string>
  ): Promise<void> {
    logger.debug({ name, value, tags, type: 'gauge' }, '[Metrics] Gauge');
  }

  async increment(
    name: string,
    value = 1,
    tags?: Record<string, string>
  ): Promise<void> {
    logger.debug({ name, value, tags, type: 'counter' }, '[Metrics] Counter');
  }

  async histogram(
    name: string,
    value: number,
    tags?: Record<string, string>
  ): Promise<void> {
    logger.debug({ name, value, tags, type: 'histogram' }, '[Metrics] Histogram');
  }

  async flush(): Promise<void> {
    logger.debug('[Metrics] Flushed');
  }
}
