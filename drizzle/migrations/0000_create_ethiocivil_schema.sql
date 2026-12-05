-- 1. Profiles & Study Preferences
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Civil Servant' CHECK (char_length(full_name) <= 120),
  full_name_am text NOT NULL DEFAULT 'የመንግስት ሠራተኛ' CHECK (char_length(full_name_am) <= 120),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
  institution text NOT NULL DEFAULT 'FDRE Civil Service / Public Sector' CHECK (char_length(institution) <= 160),
  auth_method text NOT NULL DEFAULT 'Email' CHECK (char_length(auth_method) <= 40),
  is_premium boolean NOT NULL DEFAULT false,
  streak_days integer NOT NULL DEFAULT 1 CHECK (streak_days >= 0),
  onboarded boolean NOT NULL DEFAULT false,
  pref_language text NOT NULL DEFAULT 'bilingual' CHECK (pref_language IN ('am', 'en', 'bilingual')),
  pref_daily_goal_min integer NOT NULL DEFAULT 30 CHECK (pref_daily_goal_min IN (15, 30, 45, 60)),
  pref_theme text NOT NULL DEFAULT 'light' CHECK (pref_theme IN ('light', 'sepia', 'dark')),
  pref_font_size integer NOT NULL DEFAULT 15 CHECK (pref_font_size BETWEEN 13 AND 19),
  pref_quiz_gate_enabled boolean NOT NULL DEFAULT true,
  selected_unit_id text NOT NULL DEFAULT 'p1-u1',
  exam_job_tier text NOT NULL DEFAULT 'Professional' CHECK (exam_job_tier IN ('Technician', 'Professional', 'Leadership', 'All')),
  exam_question_count integer NOT NULL DEFAULT 10 CHECK (exam_question_count IN (10, 20, 50, 100, 200)),
  exam_lang text NOT NULL DEFAULT 'bilingual' CHECK (exam_lang IN ('am', 'en', 'bilingual')),
  exam_mode text NOT NULL DEFAULT 'practice' CHECK (exam_mode IN ('practice', 'timed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id AND is_premium = false);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- Prevent client-side privilege escalation of is_premium & auto-update updated_at
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.is_premium IS DISTINCT FROM OLD.is_premium
     AND coalesce(auth.role(), '') = 'authenticated' THEN
    RAISE EXCEPTION 'Direct modification of premium status is not allowed';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_profile_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_updates();

-- Auto-create profile row on auth signup (Email, Google, Lovable)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_provider text;
BEGIN
  v_name := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'name'), ''),
    nullif(split_part(coalesce(NEW.email, ''), '@', 1), ''),
    'Civil Servant'
  );
  v_provider := coalesce(
    nullif(trim(NEW.raw_app_meta_data->>'provider'), ''),
    'email'
  );

  INSERT INTO public.profiles (id, full_name, auth_method)
  VALUES (NEW.id, left(v_name, 120), initcap(left(v_provider, 40)))
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Unit Progress
CREATE TABLE public.unit_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  unit_id text NOT NULL CHECK (char_length(unit_id) <= 32),
  completed boolean NOT NULL DEFAULT true,
  best_quiz_pct integer NOT NULL DEFAULT 0 CHECK (best_quiz_pct BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 1 CHECK (attempts >= 1),
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, unit_id)
);

CREATE INDEX unit_progress_user_id_idx ON public.unit_progress (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.unit_progress TO authenticated;
GRANT ALL ON public.unit_progress TO service_role;

ALTER TABLE public.unit_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own unit progress"
  ON public.unit_progress FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own unit progress"
  ON public.unit_progress FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own unit progress"
  ON public.unit_progress FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own unit progress"
  ON public.unit_progress FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- 3. Study Highlights
CREATE TABLE public.study_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  unit_id text NOT NULL CHECK (char_length(unit_id) <= 32),
  paragraph_id text NOT NULL CHECK (char_length(paragraph_id) <= 48),
  color text NOT NULL CHECK (color IN ('hl-yellow', 'hl-green', 'hl-blue', 'hl-pink')),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, paragraph_id)
);

CREATE INDEX study_highlights_user_created_idx ON public.study_highlights (user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_highlights TO authenticated;
GRANT ALL ON public.study_highlights TO service_role;

ALTER TABLE public.study_highlights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own highlights"
  ON public.study_highlights FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own highlights"
  ON public.study_highlights FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own highlights"
  ON public.study_highlights FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own highlights"
  ON public.study_highlights FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- 4. Study Bookmarks
CREATE TABLE public.study_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  unit_id text NOT NULL CHECK (char_length(unit_id) <= 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, unit_id)
);

CREATE INDEX study_bookmarks_user_created_idx ON public.study_bookmarks (user_id, created_at DESC);

GRANT SELECT, INSERT, DELETE ON public.study_bookmarks TO authenticated;
GRANT ALL ON public.study_bookmarks TO service_role;

ALTER TABLE public.study_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks"
  ON public.study_bookmarks FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own bookmarks"
  ON public.study_bookmarks FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own bookmarks"
  ON public.study_bookmarks FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- 5. Study Notes
CREATE TABLE public.study_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  unit_id text NOT NULL CHECK (char_length(unit_id) <= 32),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX study_notes_user_created_idx ON public.study_notes (user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_notes TO authenticated;
GRANT ALL ON public.study_notes TO service_role;

ALTER TABLE public.study_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes"
  ON public.study_notes FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own notes"
  ON public.study_notes FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own notes"
  ON public.study_notes FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own notes"
  ON public.study_notes FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- 6. Exam Attempts
CREATE TABLE public.exam_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_tier text NOT NULL CHECK (job_tier IN ('Technician', 'Professional', 'Leadership', 'All')),
  exam_lang text NOT NULL CHECK (exam_lang IN ('am', 'en', 'bilingual')),
  exam_mode text NOT NULL CHECK (exam_mode IN ('practice', 'timed')),
  correct_count integer NOT NULL CHECK (correct_count >= 0),
  total_questions integer NOT NULL CHECK (total_questions > 0),
  score_pct integer NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  cluster_stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX exam_attempts_user_completed_idx ON public.exam_attempts (user_id, completed_at DESC);

GRANT SELECT, INSERT, DELETE ON public.exam_attempts TO authenticated;
GRANT ALL ON public.exam_attempts TO service_role;

ALTER TABLE public.exam_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own exam attempts"
  ON public.exam_attempts FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own exam attempts"
  ON public.exam_attempts FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own exam attempts"
  ON public.exam_attempts FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- 7. Support Messages
CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX support_messages_user_created_idx ON public.support_messages (user_id, created_at DESC);

GRANT SELECT, INSERT ON public.support_messages TO authenticated;
GRANT ALL ON public.support_messages TO service_role;

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own support messages"
  ON public.support_messages FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own support messages"
  ON public.support_messages FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- 8. Payment Transactions (server-recorded audit log)
CREATE TABLE public.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gateway text NOT NULL CHECK (gateway IN ('Telebirr', 'Chapa')),
  amount_etb integer NOT NULL CHECK (amount_etb > 0),
  status text NOT NULL CHECK (status IN ('demo_verified', 'pending', 'verified', 'failed')),
  reference text NOT NULL CHECK (char_length(reference) <= 80),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payment_transactions_user_created_idx ON public.payment_transactions (user_id, created_at DESC);

GRANT SELECT ON public.payment_transactions TO authenticated;
GRANT ALL ON public.payment_transactions TO service_role;

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payment transactions"
  ON public.payment_transactions FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);
