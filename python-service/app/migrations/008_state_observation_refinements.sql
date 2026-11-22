-- 008_state_observation_refinements.sql
-- Adds taxonomy classification to state observations and forecasts

ALTER TABLE state_economic_observations
ADD COLUMN IF NOT EXISTS observation_type TEXT NOT NULL DEFAULT 'official_actual';

ALTER TABLE state_forecasts
ADD COLUMN IF NOT EXISTS interval_type TEXT NOT NULL DEFAULT 'confidence_interval';
