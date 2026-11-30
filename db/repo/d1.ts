import { and, count, desc, eq, inArray, isNull, like, ne, or } from "drizzle-orm";
import { db as getDb } from "@/lib/db";
import { user, subscription, entitlement, stripeEvents, conversation, message, listing, listingFavorite, listingComment } from "@/db/schema";
import { sortParticipantIds, type Repos, type UserRepo, type BillingRepo, type EntitlementRepo, type MessageRepo, type ListingRepo, type ListingCommentRepo } from "./index";

const users: UserRepo = {
  async findById(id) {
    const rows = await getDb().select().from(user).where(eq(user.id, id)).limit(1);
    return rows[0] ?? null;
  },
  async findByEmail(email) {
    const rows = await getDb().select().from(user).where(eq(user.email, email)).limit(1);
    return rows[0] ?? null;
  },
  async findByUsername(username) {
    const rows = await getDb().select().from(user).where(eq(user.username, username.toLowerCase())).limit(1);
    return rows[0] ?? null;
  },
  async setStripeCustomerId(userId, stripeCustomerId) {
    await getDb().update(user).set({ stripeCustomerId, updatedAt: new Date() }).where(eq(user.id, userId));
  },
  async softDelete(userId) {
    await getDb().update(user).set({ deletedAt: new Date() }).where(eq(user.id, userId));
  },
};

const billing: BillingRepo = {
  async hasProcessedStripeEvent(eventId) {
    const rows = await getDb().select().from(stripeEvents).where(eq(stripeEvents.eventId, eventId)).limit(1);
    return rows.length > 0;
  },
  async recordStripeEventAndApply(eventId, type, payloadHash, apply) {
    try {
      await getDb().insert(stripeEvents).values({ eventId, type, payloadHash, receivedAt: new Date() });
    } catch {
      return null;
    }
    return apply();
  },
  async upsertSubscription(sub) {
    await getDb().insert(subscription).values(sub).onConflictDoUpdate({
      target: subscription.stripeSubscriptionId,
      set: {
        status: sub.status,
        stripePriceId: sub.stripePriceId,
        currentPeriodEnd: sub.currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        updatedAt: new Date(),
      },
    });
  },
  async findActiveSubscription(userId) {
    const rows = await getDb().select().from(subscription)
      .where(and(eq(subscription.userId, userId), eq(subscription.status, "active"))).limit(1);
    return rows[0] ?? null;
  },
};

const entitlements: EntitlementRepo = {
  async grant(userId, feature, expiresAt) {
    await getDb().insert(entitlement).values({
      id: crypto.randomUUID(), userId, feature, grantedAt: new Date(), expiresAt: expiresAt ?? null,
    });
  },
  async revoke(userId, feature) {
    await getDb().delete(entitlement)
      .where(and(eq(entitlement.userId, userId), eq(entitlement.feature, feature)));
  },
  async has(userId, feature) {
    const now = new Date();
    const rows = await getDb().select().from(entitlement)
      .where(and(eq(entitlement.userId, userId), eq(entitlement.feature, feature))).limit(1);
    const row = rows[0];
    if (!row) return false;
    if (row.expiresAt && row.expiresAt < now) return false;
    return true;
  },
  async list(userId) {
    return getDb().select().from(entitlement).where(eq(entitlement.userId, userId));
  },
};

const messages: MessageRepo = {
  async listConversations(userId) {
    return getDb().select().from(conversation)
      .where(or(eq(conversation.participantAId, userId), eq(conversation.participantBId, userId)))
      .orderBy(desc(conversation.updatedAt));
  },
  async findConversationForUser(conversationId, userId) {
    const rows = await getDb().select().from(conversation).where(and(
      eq(conversation.id, conversationId),
      or(eq(conversation.participantAId, userId), eq(conversation.participantBId, userId)),
    )).limit(1);
    return rows[0] ?? null;
  },
  async findOrCreateConversation(userId, recipientId, contextTitle) {
    const [participantAId, participantBId] = sortParticipantIds(userId, recipientId);
    const existing = await getDb().select().from(conversation).where(and(
      eq(conversation.participantAId, participantAId),
      eq(conversation.participantBId, participantBId),
    )).limit(1);
    if (existing[0]) return existing[0];
    await getDb().insert(conversation).values({
      id: crypto.randomUUID(), participantAId, participantBId, contextTitle: contextTitle ?? null,
      createdAt: new Date(), updatedAt: new Date(),
    }).onConflictDoNothing();
    const created = await getDb().select().from(conversation).where(and(
      eq(conversation.participantAId, participantAId),
      eq(conversation.participantBId, participantBId),
    )).limit(1);
    const row = created[0];
    if (!row) throw new Error("Could not create or retrieve the conversation");
    return row;
  },
  async listMessages(conversationId, limit) {
    return getDb().select().from(message).where(eq(message.conversationId, conversationId))
      .orderBy(desc(message.createdAt)).limit(limit);
  },
  async createMessage(input) {
    const now = new Date();
    const rows = await getDb().insert(message).values({
      id: crypto.randomUUID(), conversationId: input.conversationId, senderId: input.senderId,
      body: input.body, createdAt: now,
    }).returning();
    const row = rows[0];
    if (!row) throw new Error("Could not create the message");
    await getDb().update(conversation).set({ updatedAt: now }).where(eq(conversation.id, input.conversationId));
    return row;
  },
  async markRead(conversationId, readerId) {
    await getDb().update(message).set({ readAt: new Date() }).where(and(
      eq(message.conversationId, conversationId), ne(message.senderId, readerId), isNull(message.readAt),
    ));
  },
  async countUnread(conversationId, readerId) {
    const rows = await getDb().select({ value: count() }).from(message).where(and(
      eq(message.conversationId, conversationId), ne(message.senderId, readerId), isNull(message.readAt),
    ));
    return rows[0]?.value ?? 0;
  },
};

const listings: ListingRepo = {
  async listPublic(filters) {
    const conditions = [eq(listing.status, "active")];
    if (filters.kind) conditions.push(eq(listing.kind, filters.kind));
    if (filters.category) conditions.push(eq(listing.category, filters.category));
    else if (filters.categories?.length) conditions.push(inArray(listing.category, [...filters.categories]));
    if (filters.query) {
      const term = `%${filters.query}%`;
      conditions.push(or(like(listing.title, term), like(listing.description, term), like(listing.category, term))!);
    }
    return getDb().select().from(listing).where(and(...conditions))
      .orderBy(desc(listing.createdAt)).limit(filters.limit).offset((filters.page - 1) * filters.limit);
  },
  async findPublicById(id) {
    const rows = await getDb().select().from(listing)
      .where(and(eq(listing.id, id), eq(listing.status, "active"))).limit(1);
    return rows[0] ?? null;
  },
  async listByOwner(ownerId) {
    return getDb().select().from(listing).where(eq(listing.ownerId, ownerId)).orderBy(desc(listing.updatedAt));
  },
  async listFavorites(userId) {
    const rows = await getDb().select({ item: listing }).from(listingFavorite)
      .innerJoin(listing, eq(listingFavorite.listingId, listing.id))
      .where(eq(listingFavorite.userId, userId)).orderBy(desc(listingFavorite.createdAt));
    return rows.map((row) => row.item);
  },
  async isFavorite(userId, listingId) {
    const rows = await getDb().select({ id: listingFavorite.id }).from(listingFavorite)
      .where(and(eq(listingFavorite.userId, userId), eq(listingFavorite.listingId, listingId))).limit(1);
    return rows.length > 0;
  },
  async create(input) {
    const now = new Date();
    const rows = await getDb().insert(listing).values({
      ...input, id: crypto.randomUUID(), status: "active", createdAt: now, updatedAt: now,
    }).returning();
    const created = rows[0];
    if (!created) throw new Error("Could not create listing");
    return created;
  },
  async updateOwned(id, ownerId, input) {
    const rows = await getDb().update(listing).set({ ...input, updatedAt: new Date() })
      .where(and(eq(listing.id, id), eq(listing.ownerId, ownerId))).returning();
    return rows[0] ?? null;
  },
  async deleteOwned(id, ownerId) {
    const rows = await getDb().delete(listing)
      .where(and(eq(listing.id, id), eq(listing.ownerId, ownerId))).returning({ id: listing.id });
    return rows.length > 0;
  },
  async toggleFavorite(userId, listingId) {
    const existing = await getDb().select({ id: listingFavorite.id }).from(listingFavorite)
      .where(and(eq(listingFavorite.userId, userId), eq(listingFavorite.listingId, listingId))).limit(1);
    if (existing[0]) {
      await getDb().delete(listingFavorite).where(eq(listingFavorite.id, existing[0].id));
      return false;
    }
    await getDb().insert(listingFavorite).values({
      id: crypto.randomUUID(), userId, listingId, createdAt: new Date(),
    }).onConflictDoNothing();
    return true;
  },
};


const listingComments: ListingCommentRepo = {
  async listByListing(listingId, limit) {
    return getDb().select().from(listingComment)
      .where(eq(listingComment.listingId, listingId))
      .orderBy(desc(listingComment.createdAt))
      .limit(limit);
  },
  async countForListing(listingId) {
    const rows = await getDb().select({ value: count() }).from(listingComment)
      .where(eq(listingComment.listingId, listingId));
    return rows[0]?.value ?? 0;
  },
  async create(input) {
    const rows = await getDb().insert(listingComment).values({
      id: crypto.randomUUID(),
      listingId: input.listingId,
      userId: input.userId,
      body: input.body,
      createdAt: new Date(),
    }).returning();
    const row = rows[0];
    if (!row) throw new Error("Could not create listing comment");
    return row;
  },
};

export const repos: Repos = { users, billing, entitlements, messages, listings, listingComments };
