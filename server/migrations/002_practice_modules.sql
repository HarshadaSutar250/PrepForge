BEGIN;

ALTER TABLE public.mcq_questions
  ADD COLUMN IF NOT EXISTS explanation TEXT NOT NULL DEFAULT '';

ALTER TABLE public.users
  ALTER COLUMN email TYPE VARCHAR(254);

ALTER TABLE public.attempts
  ADD COLUMN IF NOT EXISTS evaluation_status VARCHAR(24) NOT NULL
  DEFAULT 'not_evaluated';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.attempts'::regclass
      AND conname = 'attempts_evaluation_status_check'
  ) THEN
    ALTER TABLE public.attempts
      ADD CONSTRAINT attempts_evaluation_status_check
      CHECK (evaluation_status IN ('not_evaluated', 'evaluated'))
      NOT VALID;
  END IF;
END
$$;

ALTER TABLE public.attempts
  VALIDATE CONSTRAINT attempts_evaluation_status_check;

CREATE TABLE IF NOT EXISTS public.study_notes (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title VARCHAR(120) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS study_notes_user_updated_idx
  ON public.study_notes (user_id, updated_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  practice_type VARCHAR(12) NOT NULL
    CHECK (practice_type IN ('sql', 'coding')),
  exercise_slug VARCHAR(80) NOT NULL,
  submission TEXT NOT NULL,
  evaluation_status VARCHAR(24) NOT NULL DEFAULT 'not_executed'
    CHECK (evaluation_status = 'not_executed'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS practice_attempts_user_module_idx
  ON public.practice_attempts (user_id, practice_type, created_at DESC, id DESC);

UPDATE public.mcq_questions existing
SET explanation = seed.explanation
FROM (VALUES
  ('Which data structure follows the LIFO principle?',
   'A stack uses last in, first out ordering: the most recently added item is removed first.'),
  ('Which language is primarily used to style web pages?',
   'CSS (Cascading Style Sheets) describes the presentation and layout of web documents.'),
  ('Which SQL command is used to retrieve data from a database?',
   'SELECT reads rows and columns from one or more database tables.'),
  ('Which keyword is used to create a class in Java?',
   'The class keyword declares a class in Java.'),
  ('What does HTTP stand for?',
   'HTTP stands for Hypertext Transfer Protocol, the application protocol used for web communication.')
) AS seed(question, explanation)
WHERE existing.question = seed.question
  AND COALESCE(existing.explanation, '') = '';

INSERT INTO public.questions (title, description, difficulty, category)
SELECT seed.title, seed.description, seed.difficulty, seed.category
FROM (VALUES
  ('Explain the difference between processes and threads',
   'Compare how processes and threads execute, share resources, and isolate failures. Give an example of when each is appropriate.',
   'Easy', 'Operating Systems'),
  ('How does an HTTP request travel through a web application?',
   'Describe the path from a browser request through routing, middleware, application logic, and the response.',
   'Intermediate', 'Web Development'),
  ('What is database normalization?',
   'Explain the purpose of normalization and describe a trade-off it introduces.',
   'Easy', 'Databases'),
  ('How would you design a rate limiter?',
   'Discuss a rate-limiting strategy for an API, including its storage needs and behavior across multiple application instances.',
   'Intermediate', 'Backend'),
  ('What is the difference between authentication and authorization?',
   'Define both concepts and give an example of how they are applied in a web application.',
   'Easy', 'Security'),
  ('How do database indexes improve query performance?',
   'Explain how an index helps reads and discuss its cost for writes and storage.',
   'Intermediate', 'Databases'),
  ('What makes an API idempotent?',
   'Explain idempotency and identify HTTP operations where it matters.',
   'Intermediate', 'Backend'),
  ('How would you investigate a slow endpoint?',
   'Describe a systematic approach to finding and validating the cause of an unexpectedly slow API endpoint.',
   'Intermediate', 'Backend')
) AS seed(title, description, difficulty, category)
WHERE NOT EXISTS (
  SELECT 1 FROM public.questions existing WHERE existing.title = seed.title
);

INSERT INTO public.mcq_questions
  (question, option_a, option_b, option_c, option_d, correct_option, category, difficulty, explanation)
SELECT seed.question, seed.option_a, seed.option_b, seed.option_c, seed.option_d,
       seed.correct_option, seed.category, seed.difficulty, seed.explanation
FROM (VALUES
  ('Which data structure follows the FIFO principle?',
   'Stack', 'Queue', 'Tree', 'Graph', 'B', 'Data Structures', 'Easy',
   'A queue removes items in the same order they were added: first in, first out.'),
  ('Which SQL clause filters rows before grouping?',
   'HAVING', 'ORDER BY', 'WHERE', 'GROUP BY', 'C', 'SQL', 'Easy',
   'WHERE filters individual rows before GROUP BY forms groups. HAVING filters grouped results.'),
  ('Which JavaScript value is used to represent an intentionally absent object property value?',
   'undefined', 'NaN', 'Infinity', 'Symbol', 'A', 'JavaScript', 'Easy',
   'Reading an absent object property yields undefined; it indicates no assigned value.'),
  ('What is the average lookup time for a hash table with a well-distributed hash function?',
   'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'A', 'Data Structures', 'Intermediate',
   'With a suitable hash function and controlled collisions, lookup is expected constant time.'),
  ('Which HTTP status code indicates that a request succeeded and created a resource?',
   '200', '201', '204', '304', 'B', 'Web Development', 'Easy',
   '201 Created is the conventional status for a successful request that created a resource.'),
  ('Which SQL expression counts only non-NULL values in a column?',
   'COUNT(*)', 'COUNT(column_name)', 'SUM(column_name)', 'AVG(*)', 'B', 'SQL', 'Easy',
   'COUNT(column_name) ignores NULL values, while COUNT(*) counts rows.'),
  ('Which mechanism prevents a stale browser request from overwriting newer search results?',
   'Disable CSS transitions', 'Abort or sequence requests', 'Increase the font size', 'Use a GET request only',
   'B', 'Web Development', 'Intermediate',
   'Aborting obsolete requests or applying a request sequence guard prevents out-of-order results from replacing newer state.'),
  ('What is the primary purpose of a database transaction?',
   'To compress table data', 'To group operations with atomic commit or rollback', 'To replace indexes', 'To cache all queries',
   'B', 'Databases', 'Intermediate',
   'A transaction groups operations so they can be committed together or rolled back together.')
) AS seed(question, option_a, option_b, option_c, option_d, correct_option, category, difficulty, explanation)
WHERE NOT EXISTS (
  SELECT 1 FROM public.mcq_questions existing WHERE existing.question = seed.question
);

COMMIT;
