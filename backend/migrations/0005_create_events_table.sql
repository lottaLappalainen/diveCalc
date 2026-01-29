-- Migration to create events table
-- Description: Creates the events table for storing event information

CREATE TABLE IF NOT EXISTS events (
  event_id SERIAL PRIMARY KEY,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  event_category VARCHAR(100),
  event_type VARCHAR(50),
  event_ruleset_id INTEGER,
  event_series_id INTEGER,
  event_name VARCHAR(100) NOT NULL,
  event_number INTEGER,
  event_competition_type VARCHAR(50),
  event_starttime TIMESTAMP,
  event_endtime TIMESTAMP,
  event_ruleset_json JSONB, 
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_competition_id
  ON events (competition_id);

DROP TRIGGER IF EXISTS events_set_updated_at ON events;

CREATE TRIGGER events_set_updated_at
BEFORE UPDATE ON events
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
