-- Migration: Create teams table
-- Description: Creates the teams table for storing competition teams

CREATE TABLE IF NOT EXISTS teams (
  team_id SERIAL PRIMARY KEY,
  competition_id INTEGER NOT NULL REFERENCES competitions(comp_id) ON DELETE CASCADE,
  team_name VARCHAR(255) NOT NULL,
  team_shortname VARCHAR(50) NOT NULL,
  team_country_id VARCHAR(100) NOT NULL,
  team_comment VARCHAR(255) DEFAULT '',
  team_status BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_team_shortname UNIQUE (team_shortname),
  CONSTRAINT ck_team_shortname_not_blank CHECK (trim(team_shortname) <> ''),
  CONSTRAINT ck_team_name_not_blank CHECK (trim(team_name) <> ''),
  CONSTRAINT ck_team_country_not_blank CHECK (trim(team_country_id) <> '')
);

DROP TRIGGER IF EXISTS teams_set_updated_at ON teams;

CREATE TRIGGER teams_set_updated_at
BEFORE UPDATE ON teams
FOR EACH ROW EXECUTE FUNCTION set_updated_at();