CREATE TABLE `listing_comment` (
  `id` text PRIMARY KEY NOT NULL,
  `listing_id` text NOT NULL,
  `user_id` text NOT NULL,
  `body` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`listing_id`) REFERENCES `listing`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `listing_comment_listing_created_idx` ON `listing_comment` (`listing_id`, `created_at`);
--> statement-breakpoint
CREATE INDEX `listing_comment_user_created_idx` ON `listing_comment` (`user_id`, `created_at`);
