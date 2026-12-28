CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_number text NOT NULL UNIQUE,
  full_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(trim(full_name)) >= 3)
);

CREATE TABLE IF NOT EXISTS clubs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Technology','Science','Arts','Sports','Volunteering','Other')),
  description text NOT NULL CHECK (length(description) BETWEEN 10 AND 500),
  meeting_day text NOT NULL CHECK (meeting_day IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  room text NOT NULL CHECK (length(room) BETWEEN 2 AND 30),
  max_members integer NOT NULL CHECK (max_members BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(name) BETWEEN 3 AND 60)
);
CREATE UNIQUE INDEX IF NOT EXISTS clubs_name_unique ON clubs (lower(name));
CREATE INDEX IF NOT EXISTS clubs_name_search ON clubs (name);

CREATE TABLE IF NOT EXISTS memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  club_id uuid NOT NULL REFERENCES clubs(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('member','lead')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, club_id)
);
CREATE INDEX IF NOT EXISTS memberships_student_idx ON memberships(student_id);
CREATE INDEX IF NOT EXISTS memberships_club_idx ON memberships(club_id);

CREATE TABLE IF NOT EXISTS calculator_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  input jsonb NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
