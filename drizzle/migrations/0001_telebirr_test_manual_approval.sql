CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE TABLE public.telebirr_transfer_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 reference text NOT NULL UNIQUE,
 amount_etb integer NOT NULL DEFAULT 149 CHECK (amount_etb=149),
 mode text NOT NULL DEFAULT 'test' CHECK (mode='test'),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
 created_at timestamptz NOT NULL DEFAULT now(),
 reviewed_at timestamptz,
 reviewed_by uuid REFERENCES public.profiles(id),
 CHECK (reference ~ '^[A-Z0-9-]{6,64}$'),
 CHECK ((status='pending' AND reviewed_at IS NULL AND reviewed_by IS NULL) OR (status<>'pending' AND reviewed_at IS NOT NULL AND reviewed_by IS NOT NULL))
);
GRANT SELECT, INSERT ON public.telebirr_transfer_requests TO authenticated;
GRANT ALL ON public.telebirr_transfer_requests TO service_role;
ALTER TABLE public.telebirr_transfer_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and approvers read test requests" ON public.telebirr_transfer_requests FOR SELECT TO authenticated USING ((select auth.uid())=user_id OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners submit pending test requests" ON public.telebirr_transfer_requests FOR INSERT TO authenticated WITH CHECK ((select auth.uid())=user_id AND status='pending' AND mode='test' AND amount_etb=149 AND reviewed_at IS NULL AND reviewed_by IS NULL);
CREATE INDEX telebirr_transfer_requests_user_created_idx ON public.telebirr_transfer_requests(user_id, created_at DESC);
CREATE INDEX telebirr_transfer_requests_reviewer_idx ON public.telebirr_transfer_requests(reviewed_by);
CREATE UNIQUE INDEX telebirr_one_pending_per_user ON public.telebirr_transfer_requests(user_id) WHERE status='pending';
CREATE FUNCTION public.review_telebirr_test_transfer(_id uuid, _decision text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE reviewed_id uuid;
BEGIN
 IF NOT public.has_role((select auth.uid()), 'admin') THEN RAISE EXCEPTION 'Approval access required'; END IF;
 IF _decision NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Invalid decision'; END IF;
 UPDATE public.telebirr_transfer_requests SET status=_decision, reviewed_at=now(), reviewed_by=(select auth.uid()) WHERE id=_id AND mode='test' AND status='pending' RETURNING id INTO reviewed_id;
 IF reviewed_id IS NULL THEN RAISE EXCEPTION 'Request is missing or already reviewed'; END IF;
 RETURN reviewed_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.review_telebirr_test_transfer(uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.review_telebirr_test_transfer(uuid,text) TO authenticated;
COMMENT ON TABLE public.telebirr_transfer_requests IS 'Test-only manual transfer simulation. No provider API call and no paid membership grant.';