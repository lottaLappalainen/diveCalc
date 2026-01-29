-- Migration to create event divers table
-- Description: Creates the divers table for storing diver information

CREATE TABLE IF NOT EXISTS event_divers (
  id SERIAL PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants(part_id) ON DELETE CASCADE,
  position INTEGER,
  start_points NUMERIC(10,2) DEFAULT 0,
  final_result NUMERIC(10,2) DEFAULT 0,
  rank INTEGER,
  outside_competition BOOLEAN DEFAULT FALSE,
  withdrew BOOLEAN DEFAULT FALSE,
  disqualified BOOLEAN DEFAULT FALSE,
  heat VARCHAR(50),

  UNIQUE(event_id, participant_id)
);

CREATE INDEX IF NOT EXISTS ix_event_divers_event_id ON event_divers(event_id);
CREATE INDEX IF NOT EXISTS ix_event_divers_position ON event_divers(event_id, position);
