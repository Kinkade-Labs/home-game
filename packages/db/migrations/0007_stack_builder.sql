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
CREATE INDEX `stack_runs_date` ON `stack_runs` (`date`);