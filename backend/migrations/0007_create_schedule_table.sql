-- Migration to create schedule table
-- Description: Creates the schedule table for storing schedule information

CREATE TABLE IF NOT EXISTS schedule (
  schedule_id SERIAL PRIMARY KEY,
  schedule_starttime TIMESTAMP,
  schedule_endtime TIMESTAMP,
  schedule_event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
  schedule_event_title VARCHAR(100),
  schedule_event_description VARCHAR(255),
  schedule_event_duration INTEGER
);