CREATE TABLE `stack_days` (
	`date` text PRIMARY KEY NOT NULL,
	`hands` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `stack_hands` (
	`username` text NOT NULL,
	`date` text NOT NULL,
	`hand` integer NOT NULL,
	`start_stack` integer NOT NULL,
	`staked` integer DEFAULT 0 NOT NULL,
	`end_stack` integer NOT NULL,
	`actions` text NOT NULL,
	`line` text NOT NULL,
	`at` integer NOT NULL,
	PRIMARY KEY(`username`, `date`, `hand`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `stack_hands_date` ON `stack_hands` (`date`);--> statement-breakpoint
CREATE TABLE `stack_runs` (
	`username` text NOT NULL,
	`date` text NOT NULL,
	`hand` integer DEFAULT 0 NOT NULL,
	`actions` text DEFAULT '[]' NOT NULL,
	`moves` integer DEFAULT 0 NOT NULL,
	`stack` integer NOT NULL,
	`staked` integer DEFAULT 0 NOT NULL,
	`started_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`finished_at` integer,
	`score` integer,
	PRIMARY KEY(`username`, `date`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `stack_runs_date` ON `stack_runs` (`date`);--> statement-breakpoint
CREATE TABLE `training_batches` (
	`username` text NOT NULL,
	`id` text NOT NULL,
	`at` integer NOT NULL,
	PRIMARY KEY(`username`, `id`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `training_days` (
	`username` text NOT NULL,
	`date` text NOT NULL,
	`answers` integer DEFAULT 0 NOT NULL,
	`seconds` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`username`, `date`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `training_items` (
	`username` text NOT NULL,
	`item` text NOT NULL,
	`kind` text NOT NULL,
	`concepts` text NOT NULL,
	`score` real NOT NULL,
	`seen` integer NOT NULL,
	`right` integer NOT NULL,
	`box` integer NOT NULL,
	`due_at` integer,
	`last_at` integer NOT NULL,
	PRIMARY KEY(`username`, `item`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `training_items_due` ON `training_items` (`username`,`due_at`);--> statement-breakpoint
CREATE TABLE `training_lessons` (
	`username` text NOT NULL,
	`lesson` text NOT NULL,
	`step` integer NOT NULL,
	`done_at` integer,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`username`, `lesson`),
	FOREIGN KEY (`username`) REFERENCES `players`(`username`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `training_lessons_done` ON `training_lessons` (`done_at`);