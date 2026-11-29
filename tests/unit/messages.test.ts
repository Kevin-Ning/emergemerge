import { describe, expect, it } from "vitest";
import { createConversationSchema, sendMessageSchema } from "@/lib/messages";
import { sortParticipantIds } from "@/db/repo/index";

describe("conversation input validation", () => {
  it("normalizes recipient usernames", () => {
    expect(createConversationSchema.parse({ recipientUsername: "  Alice_01 " }).recipientUsername)
      .toBe("alice_01");
  });

  it("rejects invalid recipient usernames", () => {
    expect(createConversationSchema.safeParse({ recipientUsername: "alice smith" }).success).toBe(false);
  });

  it("accepts a listing context only when it is a UUID", () => {
    expect(createConversationSchema.safeParse({ recipientUsername: "alice_01", listingId: crypto.randomUUID() }).success).toBe(true);
    expect(createConversationSchema.safeParse({ recipientUsername: "alice_01", listingId: "not-an-id" }).success).toBe(false);
  });

  it("trims message text before storing it", () => {
    expect(sendMessageSchema.parse({ body: "  Hello there  " }).body).toBe("Hello there");
  });

  it("rejects empty and oversized messages", () => {
    expect(sendMessageSchema.safeParse({ body: "   " }).success).toBe(false);
    expect(sendMessageSchema.safeParse({ body: "x".repeat(4001) }).success).toBe(false);
  });
});

describe("conversation participant ordering", () => {
  it("uses the same participant order regardless of who starts the conversation", () => {
    expect(sortParticipantIds("user-b", "user-a")).toEqual(["user-a", "user-b"]);
    expect(sortParticipantIds("user-a", "user-b")).toEqual(["user-a", "user-b"]);
  });
});
