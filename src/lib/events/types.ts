/**
 * Domain Event Types for Legacy Archive Vault
 *
 * These events represent significant domain actions that other systems may want to react to.
 */

export interface DomainEvent {
  type: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// ============================================================================
// MEMBER EVENTS
// ============================================================================

export interface MemberCreatedEvent extends DomainEvent {
  type: 'member.created';
  data: {
    memberId: string;
    email: string;
    name: string;
  };
}

export interface MemberUpdatedEvent extends DomainEvent {
  type: 'member.updated';
  data: {
    memberId: string;
    changes: Record<string, any>;
  };
}

export interface MemberStatusChangedEvent extends DomainEvent {
  type: 'member.status_changed';
  data: {
    memberId: string;
    oldStatus: string;
    newStatus: string;
  };
}

// ============================================================================
// LEGACY ITEM EVENTS
// ============================================================================

export interface LegacyItemCreatedEvent extends DomainEvent {
  type: 'legacy_item.created';
  data: {
    itemId: string;
    memberId: string;
    title: string;
    type: string;
  };
}

export interface LegacyItemUpdatedEvent extends DomainEvent {
  type: 'legacy_item.updated';
  data: {
    itemId: string;
    memberId: string;
    changes: Record<string, any>;
  };
}

export interface LegacyItemPublishedEvent extends DomainEvent {
  type: 'legacy_item.published';
  data: {
    itemId: string;
    memberId: string;
    title: string;
    slug: string;
  };
}

export interface LegacyItemDeletedEvent extends DomainEvent {
  type: 'legacy_item.deleted';
  data: {
    itemId: string;
    memberId: string;
  };
}

// ============================================================================
// COMMENT EVENTS
// ============================================================================

export interface CommentCreatedEvent extends DomainEvent {
  type: 'comment.created';
  data: {
    commentId: string;
    itemId: string;
    authorId: string;
    parentId?: string;
  };
}

export interface CommentUpdatedEvent extends DomainEvent {
  type: 'comment.updated';
  data: {
    commentId: string;
    authorId: string;
  };
}

export interface CommentDeletedEvent extends DomainEvent {
  type: 'comment.deleted';
  data: {
    commentId: string;
    itemId: string;
  };
}

// ============================================================================
// REACTION EVENTS
// ============================================================================

export interface ReactionAddedEvent extends DomainEvent {
  type: 'reaction.added';
  data: {
    reactionId: string;
    emoji: string;
    memberId: string;
    targetType: 'item' | 'comment';
    targetId: string;
  };
}

export interface ReactionRemovedEvent extends DomainEvent {
  type: 'reaction.removed';
  data: {
    reactionId: string;
    emoji: string;
    memberId: string;
    targetType: 'item' | 'comment';
    targetId: string;
  };
}

// ============================================================================
// ENDORSEMENT EVENTS
// ============================================================================

export interface EndorsementCreatedEvent extends DomainEvent {
  type: 'endorsement.created';
  data: {
    endorsementId: string;
    itemId: string;
    endorserId: string;
    endorsedId: string;
    relationship?: string;
  };
}

// ============================================================================
// COLLECTION EVENTS
// ============================================================================

export interface CollectionCreatedEvent extends DomainEvent {
  type: 'collection.created';
  data: {
    collectionId: string;
    title: string;
    slug: string;
  };
}

export interface CollectionPublishedEvent extends DomainEvent {
  type: 'collection.published';
  data: {
    collectionId: string;
    title: string;
    slug: string;
    itemCount: number;
  };
}

export interface CollectionItemAddedEvent extends DomainEvent {
  type: 'collection.item_added';
  data: {
    collectionId: string;
    itemId: string;
    nominatedBy?: string;
  };
}

export interface CollectionItemRemovedEvent extends DomainEvent {
  type: 'collection.item_removed';
  data: {
    collectionId: string;
    itemId: string;
  };
}

// ============================================================================
// REVIEW EVENTS
// ============================================================================

export interface ReviewCreatedEvent extends DomainEvent {
  type: 'review.created';
  data: {
    reviewId: string;
    itemId: string;
    reviewerId: string;
    reviewedId: string;
  };
}

export interface ReviewCompletedEvent extends DomainEvent {
  type: 'review.completed';
  data: {
    reviewId: string;
    itemId: string;
    status: string;
    rating?: number;
  };
}

// ============================================================================
// COLLABORATION EVENTS
// ============================================================================

export interface CollaborationInvitedEvent extends DomainEvent {
  type: 'collaboration.invited';
  data: {
    collaborationId: string;
    itemId: string;
    collaboratorId: string;
    role: string;
  };
}

export interface CollaborationAcceptedEvent extends DomainEvent {
  type: 'collaboration.accepted';
  data: {
    collaborationId: string;
    itemId: string;
    collaboratorId: string;
  };
}

export interface CollaborationDeclinedEvent extends DomainEvent {
  type: 'collaboration.declined';
  data: {
    collaborationId: string;
    itemId: string;
    collaboratorId: string;
  };
}

// ============================================================================
// MENTION EVENTS
// ============================================================================

export interface MemberMentionedEvent extends DomainEvent {
  type: 'member.mentioned';
  data: {
    mentionId: string;
    commentId: string;
    memberId: string;
    authorId: string;
  };
}

// ============================================================================
// ACTIVITY EVENTS
// ============================================================================

export interface ViewRecordedEvent extends DomainEvent {
  type: 'view.recorded';
  data: {
    entityType: string;
    entityId: string;
    viewerId?: string;
  };
}

// ============================================================================
// UNION TYPE
// ============================================================================

export type AnyDomainEvent =
  | MemberCreatedEvent
  | MemberUpdatedEvent
  | MemberStatusChangedEvent
  | LegacyItemCreatedEvent
  | LegacyItemUpdatedEvent
  | LegacyItemPublishedEvent
  | LegacyItemDeletedEvent
  | CommentCreatedEvent
  | CommentUpdatedEvent
  | CommentDeletedEvent
  | ReactionAddedEvent
  | ReactionRemovedEvent
  | EndorsementCreatedEvent
  | CollectionCreatedEvent
  | CollectionPublishedEvent
  | CollectionItemAddedEvent
  | CollectionItemRemovedEvent
  | ReviewCreatedEvent
  | ReviewCompletedEvent
  | CollaborationInvitedEvent
  | CollaborationAcceptedEvent
  | CollaborationDeclinedEvent
  | MemberMentionedEvent
  | ViewRecordedEvent;
