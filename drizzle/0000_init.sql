CREATE TABLE IF NOT EXISTS `organizations` (
  `id` text PRIMARY KEY NOT NULL,
  `slug` text NOT NULL UNIQUE,
  `name` text NOT NULL,
  `created_at` integer NOT NULL
);

CREATE TABLE IF NOT EXISTS `users` (
  `id` text PRIMARY KEY NOT NULL,
  `email` text NOT NULL UNIQUE,
  `name` text,
  `created_at` integer NOT NULL
);

CREATE TABLE IF NOT EXISTS `memberships` (
  `id` text PRIMARY KEY NOT NULL,
  `organization_id` text NOT NULL REFERENCES `organizations`(`id`) ON DELETE CASCADE,
  `user_id` text NOT NULL REFERENCES `users`(`id`) ON DELETE CASCADE,
  `role` text NOT NULL,
  `created_at` integer NOT NULL
);

CREATE TABLE IF NOT EXISTS `projects` (
  `id` text PRIMARY KEY NOT NULL,
  `organization_id` text NOT NULL REFERENCES `organizations`(`id`) ON DELETE CASCADE,
  `name` text NOT NULL,
  `description` text,
  `created_at` integer NOT NULL
);

CREATE INDEX IF NOT EXISTS `memberships_org` ON `memberships` (`organization_id`);
CREATE INDEX IF NOT EXISTS `memberships_user` ON `memberships` (`user_id`);
CREATE INDEX IF NOT EXISTS `projects_org` ON `projects` (`organization_id`);
