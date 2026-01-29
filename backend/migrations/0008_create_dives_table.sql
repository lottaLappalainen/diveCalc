-- Migration to create dives table
-- Description: Creates the dives table for storing dive information

CREATE TABLE IF NOT EXISTS dives (
  dive_id SERIAL PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants(part_id) ON DELETE CASCADE,
  dive_number INTEGER NOT NULL,
  dive_code VARCHAR(50) NOT NULL,
  dive_height DOUBLE PRECISION,
  dive_difficulty DOUBLE PRECISION,
  dive_description VARCHAR(255),
  dive_groups VARCHAR(50),
  dive_directions VARCHAR(50),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_dive_per_event_diver UNIQUE (event_id, participant_id, dive_number)
);

CREATE INDEX IF NOT EXISTS ix_dives_event_participant
  ON dives(event_id, participant_id);

DROP TRIGGER IF EXISTS dives_set_updated_at ON dives;

CREATE TRIGGER dives_set_updated_at
BEFORE UPDATE ON dives
FOR EACH ROW EXECUTE FUNCTION set_updated_at();