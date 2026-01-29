-- Migration: 0013_create_event_judges.sql
-- Description: Creates the event_judges table for storing judges assigned to events

CREATE TABLE IF NOT EXISTS event_judges (
  event_judge_id   SERIAL PRIMARY KEY,
  competition_id   INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  event_id         INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  judge_id         INTEGER NOT NULL REFERENCES judges(judge_id) ON DELETE CASCADE,
  seat_number      INTEGER,                   -- nullable so being able to use roles-only
  role             VARCHAR(50),               -- e.g. 'Secretary', 'Tuomari 1', 'Reserve'
  is_head_judge    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_event_judge UNIQUE (event_id, judge_id),
  CONSTRAINT uq_event_seat UNIQUE (event_id, seat_number)
);

DROP TRIGGER IF EXISTS event_judges_set_updated_at ON event_judges;
CREATE TRIGGER event_judges_set_updated_at
BEFORE UPDATE ON event_judges
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX idx_event_judges_event ON event_judges(event_id);
CREATE INDEX idx_event_judges_judge ON event_judges(judge_id);
