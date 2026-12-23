CREATE TABLE `arcade_battle_players` (
	`battle_id` text NOT NULL,
	`username` text NOT NULL,
	`kingdom` text NOT NULL,
	`place` integer NOT NULL,
	`points` integer NOT NULL,
	`kills` integer NOT NULL,
	`taken` integer NOT NULL,
	PRIMARY KEY(`battle_id`, `username`),
	FOREIGN KEY (`battle_id`) REFERENCES `arcade_battles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `arcade_battle_players_user` ON `arcade_battle_players` (`username`);--> statement-breakpoint
CREATE TABLE `arcade_battles` (
	`id` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`status` text NOT NULL,
	`max` integer NOT NULL,
	`people` text DEFAULT '[]' NOT NULL,
	`seconds` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`ended_at` integer,
	FOREIGN KEY (`host`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `arcade_battles_status` ON `arcade_battles` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `arcade_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`game` text NOT NULL,
	`kingdom` text NOT NULL,
	`level` integer NOT NULL,
	`points` integer NOT NULL,
	`seconds` integer NOT NULL,
	`kills` integer NOT NULL,
	`taken` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `arcade_runs_best` ON `arcade_runs` (`game`,`level`,`points`);--> statement-breakpoint
CREATE INDEX `arcade_runs_user` ON `arcade_runs` (`username`,`created_at`);--> statement-breakpoint
CREATE TABLE `arcade_spots` (
	`character` text PRIMARY KEY NOT NULL,
	`claimed_by` text,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`claimed_by`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `arcade_spots_claimed_by_unique` ON `arcade_spots` (`claimed_by`);