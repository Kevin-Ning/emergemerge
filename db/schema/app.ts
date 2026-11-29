import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

// Per-user rate-limit counters. Bucketed by (userId, bucket, windowStart).
export const rateLimit = sqliteTable("rate_limit", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowStart: integer("window_start", { mode: "timestamp" }).notNull(),
});

// Soft-deletion queue: rows here are purged by a Cron/Queue after the grace period.
export const deletionQueue = sqliteTable("deletion_queue", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  requestedAt: integer("requested_at", { mode: "timestamp" }).notNull(),
  purgeAt: integer("purge_at", { mode: "timestamp" }).notNull(),
}, (t) => [
  index("del_purge_idx").on(t.purgeAt),
]);

// Audit log (keep small — use Analytics Engine for high-volume events).
export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  metadata: text("metadata"),
  ipAddress: text("ip_address"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, (t) => [
  index("audit_user_idx").on(t.userId),
  index("audit_created_idx").on(t.createdAt),
]);

export const conversation = sqliteTable("conversation", {
  id: text("id").primaryKey(),
  participantAId: text("participant_a_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  participantBId: text("participant_b_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  contextTitle: text("context_title"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, (t) => [
  uniqueIndex("conversation_participants_unique").on(t.participantAId, t.participantBId),
  index("conversation_participant_a_idx").on(t.participantAId),
  index("conversation_participant_b_idx").on(t.participantBId),
  index("conversation_updated_idx").on(t.updatedAt),
]);

export const message = sqliteTable("message", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull().references(() => conversation.id, { onDelete: "cascade" }),
  senderId: text("sender_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  readAt: integer("read_at", { mode: "timestamp" }),
}, (t) => [
  index("message_conversation_created_idx").on(t.conversationId, t.createdAt),
  index("message_conversation_sender_read_idx").on(t.conversationId, t.senderId, t.readAt),
]);
