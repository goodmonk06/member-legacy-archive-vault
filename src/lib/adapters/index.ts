/**
 * Adapter Interfaces for Legacy Archive Vault
 *
 * These interfaces define extension points where external services can be plugged in.
 * Each adapter can be swapped with different implementations (e.g., email vs Slack notifications).
 */

// ============================================================================
// NOTIFICATION ADAPTER
// ============================================================================

export interface NotificationMessage {
  to: string | string[];
  subject?: string;
  body: string;
  html?: string;
  metadata?: Record<string, any>;
}

export interface INotificationAdapter {
  /**
   * Send a notification
   */
  send(message: NotificationMessage): Promise<void>;

  /**
   * Send bulk notifications
   */
  sendBulk(messages: NotificationMessage[]): Promise<void>;

  /**
   * Verify the adapter is properly configured
   */
  verify(): Promise<boolean>;
}

// ============================================================================
// STORAGE ADAPTER
// ============================================================================

export interface UploadOptions {
  filename: string;
  contentType?: string;
  folder?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
}

export interface StorageObject {
  key: string;
  url: string;
  publicUrl?: string;
  size: number;
  contentType?: string;
  uploadedAt: Date;
}

export interface IStorageAdapter {
  /**
   * Upload a file
   */
  upload(buffer: Buffer, options: UploadOptions): Promise<StorageObject>;

  /**
   * Download a file
   */
  download(key: string): Promise<Buffer>;

  /**
   * Delete a file
   */
  delete(key: string): Promise<void>;

  /**
   * Generate a signed URL for temporary access
   */
  getSignedUrl(key: string, expiresIn: number): Promise<string>;

  /**
   * List files in a folder
   */
  list(folder: string): Promise<StorageObject[]>;
}

// ============================================================================
// SEARCH ADAPTER
// ============================================================================

export interface SearchDocument {
  id: string;
  type: 'item' | 'collection' | 'member' | 'comment';
  title: string;
  content: string;
  excerpt?: string;
  author?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchQuery {
  q: string;
  type?: 'item' | 'collection' | 'member' | 'comment';
  tags?: string[];
  author?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  id: string;
  type: string;
  score: number;
  highlights?: Record<string, string[]>;
  document: SearchDocument;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  took: number; // milliseconds
  facets?: Record<string, any>;
}

export interface ISearchAdapter {
  /**
   * Index a document for search
   */
  index(document: SearchDocument): Promise<void>;

  /**
   * Index multiple documents
   */
  indexBulk(documents: SearchDocument[]): Promise<void>;

  /**
   * Remove a document from the index
   */
  remove(id: string): Promise<void>;

  /**
   * Search for documents
   */
  search(query: SearchQuery): Promise<SearchResponse>;

  /**
   * Get autocomplete suggestions
   */
  suggest(partial: string, limit?: number): Promise<string[]>;

  /**
   * Clear all indexed documents
   */
  clear(): Promise<void>;
}

// ============================================================================
// ANALYTICS ADAPTER
// ============================================================================

export interface AnalyticsEvent {
  name: string;
  userId?: string;
  properties?: Record<string, any>;
  timestamp?: Date;
}

export interface IAnalyticsAdapter {
  /**
   * Track an event
   */
  track(event: AnalyticsEvent): Promise<void>;

  /**
   * Identify a user
   */
  identify(userId: string, traits: Record<string, any>): Promise<void>;

  /**
   * Track a page view
   */
  page(userId: string, pageName: string, properties?: Record<string, any>): Promise<void>;

  /**
   * Flush any pending events
   */
  flush(): Promise<void>;
}

// ============================================================================
// AI ADAPTER
// ============================================================================

export interface SummarizationRequest {
  text: string;
  maxLength?: number;
  style?: 'concise' | 'detailed' | 'bullet-points';
}

export interface TaggingRequest {
  text: string;
  maxTags?: number;
  existingTags?: string[];
}

export interface SentimentAnalysisRequest {
  text: string;
}

export interface SentimentResult {
  score: number; // -1 to 1
  sentiment: 'negative' | 'neutral' | 'positive';
  confidence: number;
}

export interface IAIAdapter {
  /**
   * Summarize text
   */
  summarize(request: SummarizationRequest): Promise<string>;

  /**
   * Extract or suggest tags
   */
  extractTags(request: TaggingRequest): Promise<string[]>;

  /**
   * Analyze sentiment
   */
  analyzeSentiment(request: SentimentAnalysisRequest): Promise<SentimentResult>;

  /**
   * Generate title from content
   */
  generateTitle(content: string): Promise<string>;

  /**
   * Generate excerpt from content
   */
  generateExcerpt(content: string, maxLength?: number): Promise<string>;
}

// ============================================================================
// METRICS ADAPTER
// ============================================================================

export interface MetricPoint {
  name: string;
  value: number;
  tags?: Record<string, string>;
  timestamp?: Date;
}

export interface IMetricsAdapter {
  /**
   * Record a gauge metric (current value)
   */
  gauge(name: string, value: number, tags?: Record<string, string>): Promise<void>;

  /**
   * Increment a counter metric
   */
  increment(name: string, value?: number, tags?: Record<string, string>): Promise<void>;

  /**
   * Record a histogram metric (for timing, sizes, etc.)
   */
  histogram(name: string, value: number, tags?: Record<string, string>): Promise<void>;

  /**
   * Flush any pending metrics
   */
  flush(): Promise<void>;
}
