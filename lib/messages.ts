import { z } from "zod";

export const createConversationSchema = z.object({
  recipientEmail: z.string().trim().toLowerCase().pipe(z.email()),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(4000, "Message is too long"),
});
