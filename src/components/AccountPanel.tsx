import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword, updateProfile } from 'firebase/auth';
import { Bookmark, MapPin, Trash2, UserRound, LogOut, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './AuthProvider';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { requireFirebase } from '@/lib/firebase';
import { type Place } from '@/lib/navigation';
export type Preferences = { metric:boolean; reportHours:number };
export function AccountPanel({ mode,onPick,preferences,onPreferences }: { mode:string;onPick:(place:Place)=>void;preferences:Preferences;onPreferences:(p:Preferences)=>void }) {
  const {user,logout} = useAuth();
  const [places,setPlaces] = useState<(Place&{id:string})[]>([]);
  const [name,setName] = useState(user?.displayName||'');
  const [currentPassword,setCurrentPassword] = useState(''); const [newPassword,setNewPassword] = useState('');
  const [history,setHistory] = useState<{id:string;category:string;placeName:string}[]>([]);
  useEffect(()=>{
    if (!user) return;
    setName(user.displayName || '');
    const db = requireFirebase().db;
    if(mode==='saved'||mode==='recent') return onSnapshot(collection(db,'profiles',user.uid,mode==='saved'?'savedPlaces':'recentSearches'), snapshot=>setPlaces(snapshot.docs.map(row=>({...row.data(),id:row.id}) as Place&{id:string})),()=>toast.error('Could not load your places.'));
    if(mode==='profile') return onSnapshot(query(collection(db,'reports'),where('userId','==',user.uid)),snapshot=>setHistory(snapshot.docs.map(row=>({id:row.id,category:row.data()['category'] as string,placeName:row.data()['placeName'] as string}))),()=>toast.error('Could not load report history.'));
    return undefined;
  },[user,mode]);
  async function saveProfile() {
    if(!user)return;
    try {await updateProfile(user,{displayName:name});await setDoc(doc(requireFirebase().db,'profiles',user.uid),{displayName:name},{merge:true});toast.success('Profile updated.');}catch {toast.error('Profile could not be updated.');}
  }
  async function savePreferences(next:Preferences) {
    onPreferences(next);
    if(user)try{await setDoc(doc(requireFirebase().db,'profiles',user.uid),next,{merge:true});}catch{toast.error('Preferences could not be saved.');}
  }
  async function changePassword() {
    if(!user?.email)return;
    try{await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,currentPassword));await updatePassword(user,newPassword);setCurrentPassword('');setNewPassword('');toast.success('Password updated.');}catch{toast.error('Check your current password and try again.');}
  }
  if(mode==='settings')return <div><p className="eyebrow">Make it your own</p><h1 className="panel-title">Settings</h1><div className="setting-row"><div><p className="font-bold text-sm">Metric distances</p><p className="text-xs text-muted-foreground mt-1">Kilometers instead of miles</p></div><Switch checked={preferences.metric} onCheckedChange={metric=>void savePreferences({...preferences,metric})} aria-label="Metric distances"/></div><label className="setting-row"><div><p className="font-bold text-sm">Report expiration</p><p className="text-xs text-muted-foreground mt-1">How long your reports stay visible</p></div><select aria-label="Report expiration" className="bg-muted text-sm p-2 rounded-md" value={preferences.reportHours} onChange={e=>void savePreferences({...preferences,reportHours:Number(e.target.value)})}>{[1,2,4,8,24].map(h=><option key={h} value={h}>{h} hr</option>)}</select></label><div className="notice">{user?'Your preferences are saved to your account.':'Sign in to save your preferences across devices.'}</div></div>;
  if(!user)return <div><p className="eyebrow">Your TRAFFIX</p><h1 className="panel-title">{mode==='saved'?'Your favorite places.':mode==='recent'?'Pick up where you left off.':'Every drive, more you.'}</h1><div className="empty-state"><UserRound/><h2>Let’s make it personal</h2><p>Sign in to see your {mode==='saved'?'saved places':mode==='recent'?'recent searches':'profile and report history'}.</p><Button asChild><Link to="/login">Sign in<ShieldCheck/></Link></Button></div></div>;
  if(mode==='profile')return <div><p className="eyebrow">Your account</p><h1 className="panel-title">My profile</h1><div className="profile-avatar">{user.photoURL?<img src={user.photoURL} alt="Your profile" referrerPolicy="no-referrer"/>:<UserRound size={30}/>}</div><label className="form-label">Display name<input className="standalone-input" value={name} onChange={e=>setName(e.target.value)}/></label><p className="text-xs text-muted-foreground my-4">{user.email}</p><Button className="full-action" onClick={saveProfile}>Save profile</Button>{user.providerData.some(p=>p.providerId==='password')&&<div className="mt-6 grid gap-3"><p className="font-bold text-sm">Change password</p><input className="standalone-input" type="password" aria-label="Current password" placeholder="Current password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/><input className="standalone-input" type="password" aria-label="New password" placeholder="New password" minLength={6} value={newPassword} onChange={e=>setNewPassword(e.target.value)}/><Button variant="outline" disabled={newPassword.length<6||!currentPassword} onClick={changePassword}>Update password</Button></div>}<p className="eyebrow mt-8 mb-3">Your report history</p>{history.length?history.map(r=><div className="py-3 border-b text-xs" key={r.id}><strong>{r.category}</strong><p className="text-muted-foreground mt-1">{r.placeName}</p></div>):<p className="text-xs text-muted-foreground">No reports yet.</p>}<Button variant="ghost" className="mt-6" onClick={()=>void logout().catch(()=>toast.error('Could not sign out.'))}><LogOut/>Sign out</Button></div>;
  return <div><p className="eyebrow">{mode==='saved'?'Always a tap away':'Your last adventures'}</p><h1 className="panel-title">{mode==='saved'?'Saved places':'Recent searches'}</h1>{places.length?places.map(place=><div className="flex items-center border-b" key={place.id}><Button variant="ghost" className="search-result flex-1" onClick={()=>onPick(place)}><MapPin/><span><strong>{place.name}</strong><span className="block text-muted-foreground text-xs mt-1">{place.detail}</span></span></Button><Button aria-label={`Remove ${place.name}`} variant="ghost" size="icon" onClick={()=>void deleteDoc(doc(requireFirebase().db,'profiles',user.uid,mode==='saved'?'savedPlaces':'recentSearches',place.id)).catch(()=>toast.error('Could not remove place.'))}><Trash2/></Button></div>):<div className="empty-state"><Bookmark/><h2>{mode==='saved'?'Your favorites go here':'A new road awaits'}</h2><p>{mode==='saved'?'Save a destination to keep it close.':'Your searched places will appear here.'}</p></div>}</div>;
}