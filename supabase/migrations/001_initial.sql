-- Home Tasks App — Initial Schema

CREATE TABLE members (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  phone            TEXT NOT NULL,
  callmebot_apikey TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tasks (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  points     INTEGER NOT NULL DEFAULT 1 CHECK (points > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE task_completions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id       UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  points_earned INTEGER NOT NULL,
  completed_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for time-range queries
CREATE INDEX idx_completions_completed_at ON task_completions(completed_at);
CREATE INDEX idx_completions_member       ON task_completions(member_id);
CREATE INDEX idx_completions_task         ON task_completions(task_id);

-- Auto-update updated_at on tasks
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS (enabled with permissive policies — personal app, no auth)
ALTER TABLE members         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read/write members"
  ON members FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public read/write tasks"
  ON tasks FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "public read/write task_completions"
  ON task_completions FOR ALL USING (true) WITH CHECK (true);
