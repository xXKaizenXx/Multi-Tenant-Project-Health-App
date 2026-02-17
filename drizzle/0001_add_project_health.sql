-- Project health check-in: one status + optional note per project
ALTER TABLE projects ADD COLUMN health text;
ALTER TABLE projects ADD COLUMN health_note text;
ALTER TABLE projects ADD COLUMN health_updated_at integer;
