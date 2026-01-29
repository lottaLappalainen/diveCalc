-- Migration: Create competitions table

CREATE TABLE IF NOT EXISTS competitions (
  comp_id SERIAL PRIMARY KEY,
  comp_title VARCHAR(255),
  comp_location VARCHAR(255),
  comp_manager VARCHAR(255),
  comp_startdate DATE NOT NULL,
  comp_enddate DATE NOT NULL,
  comp_webidentifier VARCHAR(100),
  comp_ruleset VARCHAR(255),  
  comp_maxHeight INTEGER[],
  comp_status BOOLEAN,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS competitions_set_updated_at ON competitions;

CREATE TRIGGER competitions_set_updated_at
BEFORE UPDATE ON competitions
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
