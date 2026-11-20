import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { getFirebase, requireFirebase } from '@/lib/firebase';
const AuthContext = createContext<{ user:User|null; ready:boolean; connected:boolean; logout:()=>Promise<void> }>({ user:null, ready:false, connected:false, logout:async()=>{} });
export function AuthProvider({ children }: { children:ReactNode }) {
  const [user,setUser] = useState<User|null>(null);
  const [ready,setReady] = useState(false);
  const [connected,setConnected] = useState(false);
  useEffect(() => {
    const services = getFirebase();
    if (!services) { setReady(true); return; }
    setConnected(true);
    return onAuthStateChanged(services.auth, next => { setUser(next); setReady(true); });
  },[]);
  return <AuthContext.Provider value={{ user, ready, connected, logout:async()=>signOut(requireFirebase().auth) }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);