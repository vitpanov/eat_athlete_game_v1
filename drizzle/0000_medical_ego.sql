CREATE TABLE `races` (
	`code` text PRIMARY KEY NOT NULL,
	`city` integer NOT NULL,
	`host` text NOT NULL,
	`guest` text,
	`a` text NOT NULL,
	`b` text,
	`readyA` integer DEFAULT 0 NOT NULL,
	`readyB` integer DEFAULT 0 NOT NULL,
	`start` integer,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `races_expiry` ON `races` (`updated`);