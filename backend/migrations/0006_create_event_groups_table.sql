-- Migration to create event_groups table
-- Description: Creates the event_groups table for storing event group information

CREATE TABLE IF NOT EXISTS event_groups (
  id SERIAL PRIMARY KEY,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful index for listing groups by competition
CREATE INDEX IF NOT EXISTS idx_event_groups_competition_id
  ON event_groups (competition_id);

-- Keep updated_at current (reuse the function defined in 01)
DROP TRIGGER IF EXISTS event_groups_set_updated_at ON event_groups;

CREATE TRIGGER event_groups_set_updated_at
BEFORE UPDATE ON event_groups
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
