# Changelog

All notable changes to the Member Legacy Archive Vault project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added - Phase 3 Expansion

#### Domain Model (19 new entities)
- **Comment** - Threaded comments on legacy items
- **Reaction** - Emoji reactions on items and comments
- **Mention** - @-mentions in comments with notifications
- **Endorsement** - Formal member endorsements with relationships
- **Tag** - Proper tag entity (migrated from JSON)
- **ItemTag** / **CollectionTag** - Many-to-many tag relationships
- **Category** - Hierarchical categorization system
- **ItemCategory** - Category assignments for items
- **Template** - Reusable item templates with prompts
- **Review** - Peer review workflow with ratings
- **Collaboration** - Multi-author legacy items
- **ActivityLog** - Comprehensive audit trail
- **Version** - Version history for legacy items
- **Snapshot** - Point-in-time profile snapshots
- **Role** / **MemberRole** - Role-based permissions
- **AccessGrant** - Time-bound access control

#### New Enums
- `ItemStatus` - DRAFT, IN_REVIEW, PUBLISHED, ARCHIVED
- `CollectionStatus` - DRAFT, PUBLISHED, ARCHIVED
- `MemberStatus` - ACTIVE, INACTIVE, SUSPENDED, ARCHIVED
- `ReviewStatus` - PENDING, APPROVED, CHANGES_REQUESTED, REJECTED
- `CollaborationRole` - LEAD, CONTRIBUTOR, REVIEWER
- `CollaborationStatus` - PENDING, ACCEPTED, DECLINED, COMPLETED
- `ActivityAction` - 13 action types for audit logging
- `SnapshotType` - PROFILE, ACHIEVEMENT, ANNUAL, CUSTOM

#### Infrastructure & DX
- **Validation** - Zod schemas for all API inputs (`src/lib/validation.ts`)
- **Error Handling** - Centralized error handler with custom error types (`src/lib/errors.ts`)
- **Logging** - Pino-based structured logging with context loggers (`src/lib/logger.ts`)
- **Metrics** - In-memory metrics collector with timing support (`src/lib/metrics.ts`)
- **CLI Tool** - Full-featured CLI with member, item, collection, tag, analytics, and db commands (`src/cli/index.ts`)
- **Docker** - Dockerfile for production builds, updated docker-compose with app service
- **Scripts** - Added typecheck, format, format:check, db:reset, test:coverage, docker:logs, cli

#### Extensibility
- **Adapter Interfaces** - 6 adapter interfaces for external services
  - `INotificationAdapter` - Email, Slack, Discord notifications
  - `IStorageAdapter` - File upload/download (S3, local, Cloudinary)
  - `ISearchAdapter` - Search indexing (Algolia, Elasticsearch)
  - `IAnalyticsAdapter` - Event tracking (Mixpanel, Segment)
  - `IAIAdapter` - AI services (summarization, tagging, sentiment)
  - `IMetricsAdapter` - Metrics reporting (DataDog, Prometheus)
- **Stub Implementations** - In-memory/console stub adapters for all interfaces
- **Event System** - Domain event bus with typed events
  - 20+ domain event types
  - Pub/sub pattern with handler registration
  - Example handlers for common workflows

#### Enhanced Entity Features
- **Member** - Added username, location, website, socialLinks, lastActiveAt, status
- **LegacyProfile** - Added highlightsJson, viewCount, featured, featuredAt
- **LegacyItem** - Added slug, excerpt, status, publishedAt, viewCount, featured, templateId
- **HighlightCollection** - Added slug, coverImageUrl, status, publishedAt, viewCount, featured, season, themeJson

#### Configuration
- **.prettierrc** - Code formatting configuration
- **.dockerignore** - Docker build optimization

### Changed
- **Database Schema** - Major expansion from 5 to 24 models
- **package.json** - Added zod, pino, pino-pretty, commander dependencies
- **docker-compose.yml** - Added app service with health checks and networking

### Documentation
- **docs/PHASE3_OVERVIEW.md** - Comprehensive Phase 3 planning document
- **CHANGELOG.md** - This file

## [0.1.0] - Initial Release

### Added - Phase 1 & 2

#### Core Features
- **Next.js 14** fullstack application with App Router
- **TypeScript** strict mode enabled
- **Prisma ORM** with PostgreSQL database
- **Tailwind CSS** for styling

#### Domain Models (Initial 5)
- **Member** - Community member profiles
- **LegacyProfile** - Member legacy summaries
- **LegacyItem** - Individual contributions (testimony, achievement, story, artifact)
- **HighlightCollection** - Curated collections
- **HighlightCollectionItem** - Ordered collection items

#### API Routes
- Member endpoints (list, profile, items)
- Legacy item CRUD
- Collection management
- Collection item management

#### UI Pages
- Home page with overview
- Member directory (`/members`)
- Member legacy page (`/members/[id]/legacy`)
- Collections gallery (`/collections`)
- Collection detail (`/collections/[id]`)

#### Components
- `LegacyItemCard` - Rich item display with metadata
- `LegacyTimeline` - Chronological timeline view
- `LegacyProfileHeader` - Profile header with visibility
- `CollectionCard` - Collection preview cards

#### Infrastructure
- Docker Compose for PostgreSQL
- Seed data with 3 members, 6 items, 3 collections
- Jest testing setup
- Basic test coverage (visibility, ordering)
- Comprehensive README

[unreleased]: https://github.com/yourusername/member-legacy-archive-vault/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yourusername/member-legacy-archive-vault/releases/tag/v0.1.0
