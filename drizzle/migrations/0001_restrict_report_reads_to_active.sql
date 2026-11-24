DROP POLICY IF EXISTS "reports public read" ON public.reports;
CREATE POLICY "reports active read" ON public.reports FOR SELECT TO anon, authenticated USING (expires_at > now());
CREATE POLICY "reports own read" ON public.reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "confirm public read" ON public.report_confirmations;
CREATE POLICY "confirm active read" ON public.report_confirmations FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.reports r WHERE r.id = report_confirmations.report_id AND r.expires_at > now()));