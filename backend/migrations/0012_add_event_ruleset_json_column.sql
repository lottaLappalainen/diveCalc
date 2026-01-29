-- Migration to add event_ruleset_json column to events table
-- Description: Adds JSONB column to store ruleset configuration data for events

ALTER TABLE events 
ADD COLUMN IF NOT EXISTS event_ruleset_json JSONB;
