-- Migration: Create seats table
-- Description: Creates the seats table for assigning judges to seats in events and competitions

CREATE TABLE IF NOT EXISTS seats (
  seat_id SERIAL PRIMARY KEY,
  seat_no INTEGER NOT NULL,
  judge_id INTEGER NOT NULL REFERENCES judges(judge_id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS seats_set_updated_at ON seats;

CREATE TRIGGER seats_set_updated_at
BEFORE UPDATE ON seats
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
