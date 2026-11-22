CREATE TABLE IF NOT EXISTS economic_scenarios (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL,
    name TEXT NOT NULL,
    scenario_type TEXT NOT NULL CHECK (scenario_type IN ('optimistic', 'baseline', 'pessimistic', 'custom')),
    assumptions JSONB NOT NULL DEFAULT '{}'::jsonb,
    results JSONB NOT NULL DEFAULT '{}'::jsonb,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_owner
    ON economic_scenarios (owner_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_scenarios_type
    ON economic_scenarios (scenario_type, created_at DESC);

CREATE TABLE IF NOT EXISTS scenario_comparisons (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL,
    name TEXT NOT NULL,
    scenario_ids UUID[] NOT NULL,
    comparison_results JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comparisons_owner
    ON scenario_comparisons (owner_id, created_at DESC);

