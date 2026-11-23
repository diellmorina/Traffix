import { supabase } from '@/integrations/supabase/client';
import type { Place } from './navigation';

export const reportCategories = ['Police', 'Traffic jam', 'Accident', 'Road closure', 'Hazard', 'Construction', 'Speed camera'] as const;
export type ReportCategory = typeof reportCategories[number];
export type TrafficReport = { id:string; category:ReportCategory; lat:number; lon:number; placeName:string; userId:string; createdAt:number; expiresAt:number; };
export function expirationMilliseconds(hours:number) { return Math.max(1,Math.min(24,hours))*60*60*1000; }
type Row = { id:string; category:string; lat:number; lon:number; place_name:string; user_id:string; created_at:string; expires_at:string };
const toReport = (r:Row):TrafficReport => ({ id:r.id, category:r.category as ReportCategory, lat:r.lat, lon:r.lon, placeName:r.place_name, userId:r.user_id, createdAt:Date.parse(r.created_at), expiresAt:Date.parse(r.expires_at) });
export async function submitReport(category:ReportCategory, place:Place, userId:string, hours:number) {
  const { error } = await supabase.from('reports').insert({ category, lat:place.lat, lon:place.lon, place_name:place.name.slice(0,500), user_id:userId, expires_at:new Date(Date.now()+expirationMilliseconds(hours)-5000).toISOString() });
  if (error) throw new Error(error.message);
}
export function watchReports(onReports:(reports:TrafficReport[])=>void, onError:(message:string)=>void) {
  let active = true;
  const load = async () => {
    const { data, error } = await supabase.from('reports').select('*').gt('expires_at', new Date().toISOString()).order('created_at',{ ascending:false });
    if (!active) return;
    if (error) onError(error.message); else onReports((data as Row[]).map(toReport));
  };
  void load();
  const channel = supabase.channel(`reports-${Math.random().toString(36).slice(2)}`).on('postgres_changes',{ event:'*', schema:'public', table:'reports' },()=>void load()).subscribe();
  return () => { active = false; void supabase.removeChannel(channel); };
}
export function watchConfirmations(reportId:string, onIds:(ids:string[])=>void) {
  let active = true;
  const load = async () => { const { data } = await supabase.from('report_confirmations').select('user_id').eq('report_id',reportId); if (active && data) onIds(data.map(r=>r.user_id)); };
  void load();
  const channel = supabase.channel(`confirm-${Math.random().toString(36).slice(2)}`).on('postgres_changes',{ event:'*', schema:'public', table:'report_confirmations', filter:`report_id=eq.${reportId}` },()=>void load()).subscribe();
  return () => { active = false; void supabase.removeChannel(channel); };
}
export async function confirmReport(reportId:string,userId:string) {
  const { error } = await supabase.from('report_confirmations').insert({ report_id:reportId, user_id:userId });
  if (error) throw new Error(error.message);
}
