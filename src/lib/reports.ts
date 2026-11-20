import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, setDoc, Timestamp, where } from 'firebase/firestore';
import { requireFirebase } from './firebase';
import type { Place } from './navigation';

export const reportCategories = ['Police', 'Traffic jam', 'Accident', 'Road closure', 'Hazard', 'Construction', 'Speed camera'] as const;
export type ReportCategory = typeof reportCategories[number];
export type TrafficReport = { id:string; category:ReportCategory; lat:number; lon:number; placeName:string; userId:string; createdAt:Timestamp|null; expiresAt:Timestamp; };
export function expirationMilliseconds(hours:number) { return Math.max(1,Math.min(24,hours))*60*60*1000; }
export async function submitReport(category:ReportCategory, place:Place, userId:string, hours:number) {
  return addDoc(collection(requireFirebase().db,'reports'), { category, lat:place.lat, lon:place.lon, placeName:place.name, userId, createdAt:serverTimestamp(), expiresAt:Timestamp.fromMillis(Date.now()+expirationMilliseconds(hours)) });
}
export function watchReports(onReports:(reports:TrafficReport[])=>void, onError:(message:string)=>void) {
  const db = requireFirebase().db;
  return onSnapshot(query(collection(db,'reports'),where('expiresAt','>',Timestamp.now())), snapshot => onReports(snapshot.docs.map(row=>({ ...row.data(),id:row.id } as TrafficReport))), error=>onError(error.message));
}
export async function confirmReport(reportId:string,userId:string) {
  await setDoc(doc(requireFirebase().db,'reports',reportId,'confirmations',userId), { userId,createdAt:serverTimestamp() });
}