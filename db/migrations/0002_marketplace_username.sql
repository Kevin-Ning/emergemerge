ALTER TABLE `user` ADD COLUMN `username` text;
--> statement-breakpoint
CREATE UNIQUE INDEX `user_username_unique` ON `user` (`username`);
--> statement-breakpoint
CREATE TABLE `listing` (
  `id` text PRIMARY KEY NOT NULL,
  `owner_id` text NOT NULL,
  `kind` text NOT NULL,
  `title` text NOT NULL,
  `description` text NOT NULL,
  `category` text NOT NULL,
  `location` text,
  `quantity` text,
  `unit` text,
  `price_type` text NOT NULL,
  `price_amount` text,
  `currency` text DEFAULT 'USD' NOT NULL,
  `status` text DEFAULT 'active' NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `listing_status_created_idx` ON `listing` (`status`,`created_at`);
--> statement-breakpoint
CREATE INDEX `listing_kind_category_idx` ON `listing` (`kind`,`category`,`status`);
--> statement-breakpoint
CREATE INDEX `listing_owner_status_idx` ON `listing` (`owner_id`,`status`);
--> statement-breakpoint
CREATE TABLE `listing_favorite` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `listing_id` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
  FOREIGN KEY (`listing_id`) REFERENCES `listing`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `listing_favorite_user_listing_unique` ON `listing_favorite` (`user_id`,`listing_id`);
--> statement-breakpoint
CREATE INDEX `listing_favorite_user_created_idx` ON `listing_favorite` (`user_id`,`created_at`);
