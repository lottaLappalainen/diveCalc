-- Migration to create judges table
-- Description: Creates the judges table for storing judge information

CREATE TABLE IF NOT EXISTS judges (
  judge_id SERIAL PRIMARY KEY,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  judge_first_name VARCHAR(100),
  judge_last_name VARCHAR(100),
  judge_team_id INTEGER REFERENCES teams(team_id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS judges_set_updated_at ON judges;

CREATE TRIGGER judges_set_updated_at
BEFORE UPDATE ON judges
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
