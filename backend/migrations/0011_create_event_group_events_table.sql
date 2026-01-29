-- Migration: create event_group_events join table
-- Enforces: an event may belong to at most one group (unique on event_id)

CREATE TABLE IF NOT EXISTS event_group_events (
  group_id INTEGER NOT NULL REFERENCES event_groups(id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, event_id)
);

-- Enforce 1:1 membership (one event -> one group)
CREATE UNIQUE INDEX IF NOT EXISTS uniq_event_group_membership
  ON event_group_events (event_id);

-- DB-level guard that group & event belong to the same competition
CREATE OR REPLACE FUNCTION ensure_same_competition()
RETURNS TRIGGER AS $$
DECLARE
  group_comp INTEGER;
  event_comp INTEGER;
BEGIN
  SELECT competition_id INTO group_comp FROM event_groups WHERE id = NEW.group_id;
  SELECT competition_id INTO event_comp FROM events WHERE event_id = NEW.event_id;

  IF group_comp IS NULL OR event_comp IS NULL OR group_comp <> event_comp THEN
    RAISE EXCEPTION 'Event % and Group % must belong to the same competition', NEW.event_id, NEW.group_id
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ensure_same_comp ON event_group_events;

CREATE TRIGGER trg_ensure_same_comp
BEFORE INSERT OR UPDATE ON event_group_events
FOR EACH ROW EXECUTE FUNCTION ensure_same_competition();
