CREATE TABLE `join_attempts` (
	`client` text PRIMARY KEY NOT NULL,
	`until` integer NOT NULL,
	`attempts` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `players` ADD `google_sub` text;--> statement-breakpoint
ALTER TABLE `players` ADD `google_email` text;--> statement-breakpoint
CREATE UNIQUE INDEX `players_google_sub_unique` ON `players` (`google_sub`);