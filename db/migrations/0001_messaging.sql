CREATE TABLE `conversation` (
  `id` text PRIMARY KEY NOT NULL,
  `participant_a_id` text NOT NULL,
  `participant_b_id` text NOT NULL,
  `context_title` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`participant_a_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`participant_b_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `conversation_participants_unique` ON `conversation` (`participant_a_id`, `participant_b_id`);
--> statement-breakpoint
CREATE INDEX `conversation_participant_a_idx` ON `conversation` (`participant_a_id`);
--> statement-breakpoint
CREATE INDEX `conversation_participant_b_idx` ON `conversation` (`participant_b_id`);
--> statement-breakpoint
CREATE INDEX `conversation_updated_idx` ON `conversation` (`updated_at`);
--> statement-breakpoint
CREATE TABLE `message` (
  `id` text PRIMARY KEY NOT NULL,
  `conversation_id` text NOT NULL,
  `sender_id` text NOT NULL,
  `body` text NOT NULL,
  `created_at` integer NOT NULL,
  `read_at` integer,
  FOREIGN KEY (`conversation_id`) REFERENCES `conversation`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`sender_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `message_conversation_created_idx` ON `message` (`conversation_id`, `created_at`);
--> statement-breakpoint
CREATE INDEX `message_conversation_sender_read_idx` ON `message` (`conversation_id`, `sender_id`, `read_at`);
