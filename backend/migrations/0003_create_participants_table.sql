-- Migration: Create participants table
-- Description: Creates the participants table for storing participant information

CREATE TABLE IF NOT EXISTS participants (
  part_id SERIAL PRIMARY KEY,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  part_first_name VARCHAR(100) NOT NULL,
  part_last_name VARCHAR(100) NOT NULL,
  part_date_of_birth DATE,
  part_gender VARCHAR(10),
  part_license_number VARCHAR(100),
  part_comment VARCHAR(255),
  part_status BOOLEAN DEFAULT TRUE,
  part_team_id INTEGER REFERENCES teams(team_id) ON DELETE SET NULL,
  part_secondary_team_id INTEGER REFERENCES teams(team_id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index for searching by license number
-- CREATE UNIQUE INDEX IF NOT EXISTS ux_part_license_number
--   ON participants (part_license_number)
--   WHERE part_license_number IS NOT NULL;

DROP TRIGGER IF EXISTS participants_set_updated_at ON participants;
CREATE TRIGGER participants_set_updated_at
BEFORE UPDATE ON participants
FOR EACH ROW EXECUTE FUNCTION set_updated_at();