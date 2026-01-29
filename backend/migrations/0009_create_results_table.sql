-- Migration: Create results table
-- Description: Stores event results for each diver
CREATE TABLE IF NOT EXISTS results (
  res_id SERIAL PRIMARY KEY,
  res_event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
  res_diver_id INTEGER REFERENCES participants(part_id) ON DELETE CASCADE,
  res_scores JSONB,
  res_placement INTEGER,
  res_per_round JSONB,
  res_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  res_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
