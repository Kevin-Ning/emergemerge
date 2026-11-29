import { z } from "zod";

export const createConversationSchema = z.object({
  recipientUsername: z.string().trim().toLowerCase().min(3).max(30).regex(/^[a-z0-9_.]+$/),
  listingId: z.uuid().optional(),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(4000, "Message is too long"),
});
