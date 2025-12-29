-- SQL Query to create generated_test_cases table in Supabase
-- Run this in the Supabase SQL Editor

CREATE TABLE IF NOT EXISTS generated_test_cases (
  id BIGSERIAL PRIMARY KEY,
  module_name TEXT NOT NULL,
  requirement_id TEXT NOT NULL,
  test_type TEXT NOT NULL,
  priority TEXT NOT NULL,
  test_case_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optional: Create an index on commonly queried fields
CREATE INDEX IF NOT EXISTS idx_generated_test_cases_module_name ON generated_test_cases(module_name);
CREATE INDEX IF NOT EXISTS idx_generated_test_cases_requirement_id ON generated_test_cases(requirement_id);
CREATE INDEX IF NOT EXISTS idx_generated_test_cases_created_at ON generated_test_cases(created_at DESC);

