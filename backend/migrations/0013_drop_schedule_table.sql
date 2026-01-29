-- Migration: drop schedule table
-- This migration removes the schedule table from the database

DROP TABLE IF EXISTS schedule CASCADE;
