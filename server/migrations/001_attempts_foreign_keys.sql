BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.attempts'::regclass
      AND conname = 'attempts_user_id_fkey'
  ) THEN
    ALTER TABLE public.attempts
      ADD CONSTRAINT attempts_user_id_fkey
      FOREIGN KEY (user_id)
      REFERENCES public.users (id)
      ON DELETE RESTRICT
      NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.attempts'::regclass
      AND conname = 'attempts_question_id_fkey'
  ) THEN
    ALTER TABLE public.attempts
      ADD CONSTRAINT attempts_question_id_fkey
      FOREIGN KEY (question_id)
      REFERENCES public.questions (id)
      ON DELETE RESTRICT
      NOT VALID;
  END IF;
END
$$;

ALTER TABLE public.attempts
  VALIDATE CONSTRAINT attempts_user_id_fkey;

ALTER TABLE public.attempts
  VALIDATE CONSTRAINT attempts_question_id_fkey;

COMMIT;
