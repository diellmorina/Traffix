import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
const AuthContext = createContext<{ user:User|null; ready:boolean; connected:boolean; logout:()=>Promise<void> }>({ user:null, ready:false, connected:true, logout:async()=>{} });
export function AuthProvider({ children }: { children:ReactNode }) {
  const [user,setUser] = useState<User|null>(null);
  const [ready,setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); setReady(true); });
    void supabase.auth.getSession().then(({ data:d, error }) => {
      if (!active) return;
      if (error) console.error('[Auth] Failed to restore the session.', error);
      else setUser(d.session?.user ?? null);
      setReady(true);
    }).catch((error: unknown) => {
      if (!active) return;
      console.error('[Auth] Failed to restore the session.', error);
      setReady(true);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  },[]);
  return <AuthContext.Provider value={{ user, ready, connected:true, logout:async()=>{ const { error } = await supabase.auth.signOut(); if (error) throw error; } }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
export function displayNameOf(user:User|null) { const m = user?.user_metadata ?? {}; return (m['full_name'] ?? m['name'] ?? '') as string; }
