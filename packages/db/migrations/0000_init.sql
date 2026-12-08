CREATE TABLE `game_chat` (
	`game_id` text NOT NULL,
	`seq` integer NOT NULL,
	`at` integer NOT NULL,
	`username` text NOT NULL,
	`text` text NOT NULL,
	PRIMARY KEY(`game_id`, `seq`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `game_log` (
	`game_id` text NOT NULL,
	`seq` integer NOT NULL,
	`at` integer NOT NULL,
	`event` text NOT NULL,
	PRIMARY KEY(`game_id`, `seq`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `game_results` (
	`game_id` text NOT NULL,
	`username` text NOT NULL,
	`bought_in` integer NOT NULL,
	`cashed_out` integer NOT NULL,
	`net` integer NOT NULL,
	`stats` text NOT NULL,
	PRIMARY KEY(`game_id`, `username`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `results_user` ON `game_results` (`username`);--> statement-breakpoint
CREATE TABLE `games` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`host` text NOT NULL,
	`status` text NOT NULL,
	`settings` text NOT NULL,
	`hands` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`ended_at` integer
);
--> statement-breakpoint
CREATE INDEX `games_status` ON `games` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `hole_cards` (
	`game_id` text NOT NULL,
	`hand` integer NOT NULL,
	`username` text NOT NULL,
	`events` text NOT NULL,
	PRIMARY KEY(`game_id`, `username`, `hand`),
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `invite` (
	`id` integer PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`changed_by` text NOT NULL,
	`changed_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`game_id` text NOT NULL,
	`from_user` text NOT NULL,
	`to_user` text NOT NULL,
	`amount` integer NOT NULL,
	`paid_at` integer,
	`disputed_at` integer,
	`received_at` integer,
	`nudged_at` integer,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `payments_game` ON `payments` (`game_id`);--> statement-breakpoint
CREATE INDEX `payments_from` ON `payments` (`from_user`);--> statement-breakpoint
CREATE INDEX `payments_to` ON `payments` (`to_user`);--> statement-breakpoint
CREATE TABLE `players` (
	`username` text PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`venmo` text DEFAULT '' NOT NULL,
	`avatar` text DEFAULT 'shark' NOT NULL,
	`password_hash` text NOT NULL,
	`settings` text DEFAULT '{}' NOT NULL,
	`failed_sign_ins` integer DEFAULT 0 NOT NULL,
	`locked_until` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reset_links` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`used_at` integer,
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessions_username` ON `sessions` (`username`);