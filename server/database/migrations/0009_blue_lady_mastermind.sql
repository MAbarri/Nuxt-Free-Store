ALTER TABLE `orders` ADD `archived_at` integer;--> statement-breakpoint
CREATE INDEX `orders_archived_at_idx` ON `orders` (`archived_at`);