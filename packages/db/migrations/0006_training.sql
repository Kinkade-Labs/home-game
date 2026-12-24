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