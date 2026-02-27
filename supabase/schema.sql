-- ============================================================
-- Survey Manager - Supabase Database Schema
-- ============================================================
-- Execute this script in Supabase SQL Editor:
-- https://supabase.com/dashboard > Your Project > SQL Editor
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. SURVEYS
-- ============================================================
CREATE TABLE surveys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'closed')),
  event_name TEXT DEFAULT '',
  event_id TEXT DEFAULT '',
  responses_count INTEGER DEFAULT 0,
  responses_limit INTEGER DEFAULT 500,
  completion_rate NUMERIC(5,2) DEFAULT 0,
  languages TEXT[] DEFAULT ARRAY['en'],
  is_anonymous BOOLEAN DEFAULT false,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 2. QUESTIONS
-- ============================================================
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  required BOOLEAN DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  options JSONB DEFAULT '[]'::jsonb,
  config JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_questions_survey_id ON questions(survey_id);
CREATE INDEX idx_questions_sort_order ON questions(survey_id, sort_order);

-- ============================================================
-- 3. RESPONSES
-- ============================================================
CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
  participant_name TEXT DEFAULT '',
  participant_email TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  duration INTEGER DEFAULT 0, -- seconds
  score INTEGER DEFAULT 0,
  device TEXT DEFAULT 'desktop' CHECK (device IN ('mobile', 'desktop', 'tablet')),
  language TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_responses_survey_id ON responses(survey_id);
CREATE INDEX idx_responses_status ON responses(status);

-- ============================================================
-- 4. RESPONSE ANSWERS
-- ============================================================
CREATE TABLE response_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  value JSONB NOT NULL DEFAULT 'null'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_response_answers_response_id ON response_answers(response_id);
CREATE INDEX idx_response_answers_question_id ON response_answers(question_id);
CREATE UNIQUE INDEX idx_response_answers_unique ON response_answers(response_id, question_id);

-- ============================================================
-- 5. TEMPLATES
-- ============================================================
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  question_count INTEGER DEFAULT 0,
  category TEXT DEFAULT '',
  icon TEXT DEFAULT 'ClipboardCheck',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 6. AUTO-UPDATE updated_at TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER surveys_updated_at
  BEFORE UPDATE ON surveys
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- 7. COMPUTED: responses_count & completion_rate on surveys
-- ============================================================
CREATE OR REPLACE FUNCTION update_survey_stats()
RETURNS TRIGGER AS $$
DECLARE
  total_count INTEGER;
  completed_count INTEGER;
BEGIN
  SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'completed')
  INTO total_count, completed_count
  FROM responses
  WHERE survey_id = COALESCE(NEW.survey_id, OLD.survey_id);

  UPDATE surveys
  SET
    responses_count = total_count,
    completion_rate = CASE WHEN total_count > 0 THEN ROUND((completed_count::NUMERIC / total_count) * 100, 2) ELSE 0 END,
    updated_at = now()
  WHERE id = COALESCE(NEW.survey_id, OLD.survey_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER responses_stats_insert
  AFTER INSERT ON responses
  FOR EACH ROW EXECUTE FUNCTION update_survey_stats();

CREATE TRIGGER responses_stats_update
  AFTER UPDATE ON responses
  FOR EACH ROW EXECUTE FUNCTION update_survey_stats();

CREATE TRIGGER responses_stats_delete
  AFTER DELETE ON responses
  FOR EACH ROW EXECUTE FUNCTION update_survey_stats();

-- ============================================================
-- 8. ROW LEVEL SECURITY (public access for now, no auth)
-- ============================================================
ALTER TABLE surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE response_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Allow all operations (no auth required for now)
CREATE POLICY "Allow all on surveys" ON surveys FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on questions" ON questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on responses" ON responses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on response_answers" ON response_answers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on templates" ON templates FOR ALL USING (true) WITH CHECK (true);
