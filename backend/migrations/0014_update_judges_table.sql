-- Migration: Add event_ids array column to judges table
ALTER TABLE judges
ADD COLUMN event_ids integer[] DEFAULT '{}';
