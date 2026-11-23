CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  metric boolean NOT NULL DEFAULT false,
  report_hours integer NOT NULL DEFAULT 2 CHECK (report_hours BETWEEN 1 AND 24),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.saved_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  detail text NOT NULL DEFAULT '',
  lat double precision NOT NULL,
  lon double precision NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.recent_searches (LIKE public.saved_places INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE public.recent_searches ADD PRIMARY KEY (id);
GRANT SELECT, INSERT, DELETE ON public.saved_places, public.recent_searches TO authenticated;
GRANT ALL ON public.saved_places, public.recent_searches TO service_role;
ALTER TABLE public.saved_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recent_searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saved" ON public.saved_places FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own recent" ON public.recent_searches FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  category text NOT NULL CHECK (category IN ('Police','Traffic jam','Accident','Road closure','Hazard','Construction','Speed camera')),
  lat double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon double precision NOT NULL CHECK (lon BETWEEN -180 AND 180),
  place_name text NOT NULL CHECK (char_length(place_name) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE OR REPLACE FUNCTION public.validate_report() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.created_at := now();
  IF NEW.expires_at <= now() OR NEW.expires_at > now() + interval '24 hours' THEN
    RAISE EXCEPTION 'Report expiration must be within 24 hours';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_report BEFORE INSERT ON public.reports FOR EACH ROW EXECUTE FUNCTION public.validate_report();
GRANT SELECT ON public.reports TO anon;
GRANT SELECT, INSERT, DELETE ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reports public read" ON public.reports FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "reports own insert" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reports own delete" ON public.reports FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.report_confirmations (
  report_id uuid NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, user_id)
);
GRANT SELECT ON public.report_confirmations TO anon;
GRANT SELECT, INSERT, DELETE ON public.report_confirmations TO authenticated;
GRANT ALL ON public.report_confirmations TO service_role;
ALTER TABLE public.report_confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "confirm public read" ON public.report_confirmations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "confirm own insert" ON public.report_confirmations FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.reports r WHERE r.id = report_id AND r.expires_at > now()));
CREATE POLICY "confirm own delete" ON public.report_confirmations FOR DELETE TO authenticated USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.reports;
ALTER PUBLICATION supabase_realtime ADD TABLE public.report_confirmations;