# Member Legacy Archive Vault

**メンバーの発言・成果・ストーリーを長期的な「レガシーアーカイブ」として保存・キュレーションするボールト。**

A Next.js fullstack application for curating and showcasing member contributions, transformations, and milestones. This system preserves meaningful stories and achievements for long-term impact.

## 🎯 Purpose

The Legacy Archive Vault serves as a living repository of member journeys, designed to:

- **Curate impactful contributions** - Preserve testimonies, achievements, stories, and artifacts
- **Celebrate transformations** - Document member growth and community impact
- **Enable storytelling** - Organize narratives that can be showcased with permission
- **Build legacy** - Create a lasting record of meaningful contributions

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Testing**: Jest

### Domain Models

#### LegacyProfile
Each member's legacy profile summarizing their story:
- `id`, `memberId`, `tagline`, `summaryMarkdown`
- `visibility` (PRIVATE | COMMUNITY | PUBLIC)
- `createdAt`, `updatedAt`

#### LegacyItem
Individual legacy items categorized by type:
- `id`, `memberId`, `title`, `type`, `bodyMarkdown`
- `type` (TESTIMONY | ACHIEVEMENT | STORY | ARTIFACT)
- `tagsJson` - JSON array of tags
- `sourceRefJson` - JSON object for external references
- `visibility` (PRIVATE | COMMUNITY | PUBLIC)

#### HighlightCollection
Curated collections of legacy items:
- `id`, `communityId`, `title`, `descriptionMarkdown`
- `visibility` (PRIVATE | COMMUNITY | PUBLIC)

#### HighlightCollectionItem
Join table connecting collections to items with ordering:
- `id`, `collectionId`, `legacyItemId`, `orderIndex`, `note`

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd member-legacy-archive-vault
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Start the PostgreSQL database:
```bash
npm run docker:up
```

5. Initialize the database:
```bash
npm run db:push
npm run db:seed
```

6. Start the development server:
```bash
npm run dev
```

Visit http://localhost:3000 to see the application.

## 📁 Project Structure

```
member-legacy-archive-vault/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── members/       # Member endpoints
│   │   │   └── collections/   # Collection endpoints
│   │   ├── members/           # Member pages
│   │   ├── collections/       # Collection pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── LegacyItemCard.tsx
│   │   ├── LegacyTimeline.tsx
│   │   ├── LegacyProfileHeader.tsx
│   │   └── CollectionCard.tsx
│   └── lib/
│       └── prisma.ts          # Prisma client
├── tests/                     # Test files
│   ├── visibility.test.ts
│   └── ordering.test.ts
├── docker-compose.yml         # Docker configuration
└── package.json
```

## 🔌 API Endpoints

### Members

- `GET /api/members` - List all members
- `GET /api/members/:id/legacy-profile` - Get member's legacy profile
- `PUT /api/members/:id/legacy-profile` - Update/create legacy profile
- `GET /api/members/:id/legacy-items` - Get member's legacy items
- `POST /api/members/:id/legacy-items` - Create a legacy item

### Collections

- `GET /api/collections` - List all collections
- `POST /api/collections` - Create a collection
- `GET /api/collections/:id` - Get collection details with items
- `PUT /api/collections/:id` - Update collection
- `DELETE /api/collections/:id` - Delete collection
- `POST /api/collections/:id/items` - Add item to collection
- `DELETE /api/collections/:id/items?legacyItemId=:itemId` - Remove item

## 🎨 Features

### 1. Legacy Item Management

Create and categorize legacy items:
- **Testimonies** - Personal testimonies and reflections
- **Achievements** - Milestones and accomplishments
- **Stories** - Narratives and transformation journeys
- **Artifacts** - External references (GitHub repos, documents, etc.)

Each item supports:
- Markdown formatting
- Tagging for organization
- External source references
- Visibility controls

### 2. Legacy Profiles

Each member has a legacy profile featuring:
- Tagline summarizing their journey
- Markdown summary of impact
- Timeline of all legacy items
- Visibility settings

### 3. Highlight Collections

Admins can curate themed collections:
- "Founding Members Stories"
- "Year One Achievements"
- "Transformation Journeys"

Collections support:
- Custom ordering of items
- Curator notes on each item
- Visibility controls
- Rich descriptions

### 4. Timeline Views

Legacy items are displayed in an interactive timeline:
- Grouped by year
- Chronologically sorted
- Rich card display with metadata
- Tag filtering

## 🎯 Use Cases

### For Members

1. **Document your journey** - Create legacy items as you achieve milestones
2. **Share your story** - Control visibility of your contributions
3. **Build your profile** - Craft a compelling legacy summary

### For Community Leaders

1. **Curate impact** - Create highlight collections for showcases
2. **Celebrate members** - Surface transformational stories
3. **Preserve history** - Build a long-term archive of community impact

### Integration Points

This system is designed to integrate with:
- **member-growth-timeline** - Timeline of member development
- **wisdom-snippets** - Captured insights and learnings
- **community-showcase** - Public-facing member profiles

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

### Test Coverage

- **Visibility logic** - Ensuring proper access control
- **Item ordering** - Collection item ordering and chronological sorting
- **Permission logic** - Role-based visibility rules

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Run migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data
- `npm run docker:up` - Start Docker containers
- `npm run docker:down` - Stop Docker containers
- `npm run docker:reset` - Reset database and restart

### Database Management

View and manage data with Prisma Studio:
```bash
npm run db:studio
```

Reset the database:
```bash
npm run docker:reset
npm run db:push
npm run db:seed
```

## 🔐 Visibility System

Three visibility levels control access:

- **PRIVATE** - Only visible to the item owner
- **COMMUNITY** - Visible to community members
- **PUBLIC** - Publicly visible to everyone

This applies to:
- Legacy profiles
- Legacy items
- Collections

## 📊 Data Flow

### Creating a Legacy Item

1. Member writes achievement/story
2. Categorizes by type (testimony, achievement, etc.)
3. Adds tags and optional source references
4. Sets visibility level
5. Item appears in their timeline

### Curating a Collection

1. Admin creates a collection with theme
2. Adds relevant legacy items
3. Orders items for narrative flow
4. Adds curator notes for context
5. Sets collection visibility
6. Collection appears in showcase

## 🌟 Best Practices

### For Members

- **Be authentic** - Share genuine stories and reflections
- **Include context** - Help others understand the journey
- **Use tags** - Make your items discoverable
- **Link sources** - Reference external work when relevant

### For Curators

- **Tell stories** - Order items to create narrative arcs
- **Add context** - Use curator notes to connect items
- **Respect privacy** - Only include items members are comfortable sharing
- **Regular updates** - Keep collections fresh and relevant

## 🔮 Future Enhancements

Potential features for future development:

- **Search & filtering** - Full-text search across items
- **Member permissions** - Allow members to submit items to collections
- **Import integrations** - Pull from GitHub, LinkedIn, etc.
- **Analytics** - Track views and engagement
- **Export** - Generate PDF showcases
- **Multimedia** - Support images, videos, audio
- **AI summarization** - Auto-generate profile summaries

## 📝 License

[Add your license here]

## 🤝 Contributing

This is a foundational system for member legacy management. Contributions welcome!

## 📧 Contact

[Add contact information]

---

**Built with care for preserving meaningful stories and celebrating community impact.**
