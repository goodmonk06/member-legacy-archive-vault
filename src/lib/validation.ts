import { z } from 'zod';

// Enums
export const VisibilitySchema = z.enum(['PRIVATE', 'COMMUNITY', 'PUBLIC']);
export const ItemTypeSchema = z.enum(['TESTIMONY', 'ACHIEVEMENT', 'STORY', 'ARTIFACT']);

// Legacy Profile Schemas
export const CreateLegacyProfileSchema = z.object({
  tagline: z.string().max(200).optional(),
  summaryMarkdown: z.string().max(10000).optional(),
  visibility: VisibilitySchema.default('PRIVATE'),
});

export const UpdateLegacyProfileSchema = CreateLegacyProfileSchema.partial();

// Legacy Item Schemas
export const SourceRefSchema = z.object({
  type: z.string(),
  url: z.string().url(),
  title: z.string().optional(),
  stars: z.number().optional(),
});

export const CreateLegacyItemSchema = z.object({
  title: z.string().min(1).max(300),
  type: ItemTypeSchema,
  bodyMarkdown: z.string().min(1).max(50000),
  tags: z.array(z.string()).optional(),
  sourceRef: SourceRefSchema.optional(),
  visibility: VisibilitySchema.default('PRIVATE'),
});

export const UpdateLegacyItemSchema = CreateLegacyItemSchema.partial();

// Collection Schemas
export const CreateCollectionSchema = z.object({
  title: z.string().min(1).max(200),
  descriptionMarkdown: z.string().max(10000).optional(),
  visibility: VisibilitySchema.default('COMMUNITY'),
  communityId: z.string().optional(),
});

export const UpdateCollectionSchema = CreateCollectionSchema.partial();

export const AddCollectionItemSchema = z.object({
  legacyItemId: z.string().min(1),
  orderIndex: z.number().int().min(0).optional(),
  note: z.string().max(500).optional(),
});

// Query Schemas
export const ListItemsQuerySchema = z.object({
  type: ItemTypeSchema.optional(),
  visibility: VisibilitySchema.optional(),
});

export const ListCollectionsQuerySchema = z.object({
  visibility: VisibilitySchema.optional(),
});

// Type exports
export type CreateLegacyProfile = z.infer<typeof CreateLegacyProfileSchema>;
export type UpdateLegacyProfile = z.infer<typeof UpdateLegacyProfileSchema>;
export type CreateLegacyItem = z.infer<typeof CreateLegacyItemSchema>;
export type UpdateLegacyItem = z.infer<typeof UpdateLegacyItemSchema>;
export type CreateCollection = z.infer<typeof CreateCollectionSchema>;
export type UpdateCollection = z.infer<typeof UpdateCollectionSchema>;
export type AddCollectionItem = z.infer<typeof AddCollectionItemSchema>;
