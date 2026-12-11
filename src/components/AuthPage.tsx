import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, LockKeyhole, UserRound, Navigation } from 'lucide-react';
import { Button } from './ui/button';
import { Brand } from './Brand';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { externalGoogleOAuthUrl } from '@/integrations/lovable/externalOAuth';
import appleLogo from '@/assets/apple-sign-in-white.svg.asset.json';
export function AuthPage({ mode }: { mode:'login'|'signup'|'forgot'|'reset' }) {
  const navigate = useNavigate();
  const [name,setName] = useState(''); const [email,setEmail] = useState('');
  const [password,setPassword] = useState(''); const [confirm,setConfirm] = useState('');
  const [visible,setVisible] = useState(false); const [remember,setRemember] = useState(true); void remember;
  const [busy,setBusy] = useState(false); const [error,setError] = useState(''); const [sent,setSent] = useState(false);
  const titles = { login:'Welcome back.',signup:'Your next adventure starts here.',forgot:'Forgot your password?',reset:'A fresh start.' };
  async function google() {
    setBusy(true);setError('');
    const externalOAuthUrl = externalGoogleOAuthUrl(window.location.hostname, window.location.origin);
    if (externalOAuthUrl) {
      window.location.assign(externalOAuthUrl);
      return;
    }
    const result = await lovable.auth.signInWithOAuth('google',{ redirect_uri:window.location.origin });
    if (result.error) { setError(result.error.message || 'Google sign-in could not be completed.'); setBusy(false); return; }
    if (result.redirected) return;
    setBusy(false); await navigate({ to:'/' });
  }
  async function apple() {
    setBusy(true); setError('');
    try {
      const result = await lovable.auth.signInWithOAuth('apple', { redirect_uri:window.location.origin });
      if (result.error) throw new Error('Apple sign-in could not be completed. Please try again or use another sign-in option.');
      if (result.redirected) return;
      const { data, error:sessionError } = await supabase.auth.getSession();
      if (sessionError || !data.session) throw new Error('Apple sign-in did not finish. Please try again.');
      await navigate({ to:'/' });
    } catch(e) {
      setError(e instanceof Error ? e.message : 'Apple sign-in could not be completed. Please try again.');
    } finally { setBusy(false); }
  }
  async function submit(event:FormEvent) {
    event.preventDefault(); setBusy(true);setError('');
    try {
      if (mode === 'forgot') { const { error } = await supabase.auth.resetPasswordForEmail(email,{ redirectTo:window.location.origin+'/reset-password' }); if (error) throw error; setSent(true);return; }
      if (mode === 'reset') {
        if (password !== confirm) throw new Error('The passwords do not match.');
        const { error } = await supabase.auth.updateUser({ password }); if (error) throw error; setSent(true);return;
      }
      if (mode === 'signup') {
        if (password !== confirm) throw new Error('The passwords do not match.');
        const { data, error } = await supabase.auth.signUp({ email,password,options:{ emailRedirectTo:window.location.origin,data:{ full_name:name } } });
        if (error) throw error;
        if (!data.session) { setSent(true); return; }
      } else { const { error } = await supabase.auth.signInWithPassword({ email,password }); if (error) throw error; }
      await navigate({ to:'/' });
    } catch(e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><header className="auth-header"><Link to="/" aria-label="TRAFFIX map"><Brand /></Link><Button asChild variant="ghost"><Link to="/"><ArrowLeft/>Back to map</Link></Button></header><section className="auth-content"><div className="auth-emblem"><Navigation size={28}/></div><p className="eyebrow">A better way to get there</p><h1>{titles[mode]}</h1><p className="text-sm text-muted-foreground mt-3 mb-7">{mode==='login'?'Sign in and make every drive your own.':mode==='signup'?'Join the community. Find your way.':mode==='forgot'?'We’ll send you a link to get back on the road.':'Choose a new password for your account.'}</p>
  {sent ? <div className="notice"><Mail className="mb-3 text-primary"/><h2 className="font-bold">{mode==='forgot'?'Check your inbox':mode==='signup'?'Confirm your email':'Password updated'}</h2><p>{mode==='forgot'?'If an account exists for this email, a password reset link is on its way.':mode==='signup'?'We sent a confirmation link to your email. Open it to start using TRAFFIX.':'You can now sign in with your new password.'}</p><Button asChild className="mt-4"><Link to="/login">Back to sign in<ArrowRight/></Link></Button></div> : <>{(mode==='login'||mode==='signup')&&<><Button onClick={google} disabled={busy} variant="outline" className="full-action"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.2c0-.7-.1-1.4-.2-2.1H12v4h5a4.3 4.3 0 0 1-1.9 2.8v2.6h3C20 17.7 21 15.2 21 12.2Z" fill="var(--primary)"/><path d="M12 21c2.5 0 4.6-.8 6.1-2.2l-3-2.6a5.5 5.5 0 0 1-8.2-2.9H3.8V16A9.2 9.2 0 0 0 12 21Z" fill="var(--success)"/><path d="M6.9 13.3a5.4 5.4 0 0 1 0-3.5V7.1H3.8a9.1 9.1 0 0 0 0 8.9l3.1-2.7Z" fill="var(--warning)"/><path d="M12 6.1c1.4 0 2.6.5 3.6 1.4l2.7-2.7A8.8 8.8 0 0 0 12 3a9.2 9.2 0 0 0-8.2 4.1l3.1 2.7A5.5 5.5 0 0 1 12 6.1Z" fill="var(--destructive)"/></svg>Continue with Google</Button><Button type="button" onClick={apple} disabled={busy} variant="outline" className="full-action apple-sign-in"><img src={appleLogo.url} alt=""/>Continue with Apple</Button><div className="auth-divider"><span>or</span></div></>}<form onSubmit={submit} className="grid gap-4">
  {mode==='signup'&&<label className="form-label">Full name<div className="auth-input"><UserRound size={17}/><input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></div></label>}
  {mode!=='reset'&&<label className="form-label">Email address<div className="auth-input"><Mail size={17}/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div></label>}
  {mode!=='forgot'&&<label className="form-label">{mode==='reset'?'New password':'Password'}<div className="auth-input"><LockKeyhole size={17}/><input required minLength={6} type={visible?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/><Button type="button" variant="ghost" size="icon" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff/>:<Eye/>}</Button></div></label>}
  {(mode==='signup'||mode==='reset')&&<label className="form-label">Confirm password<div className="auth-input"><LockKeyhole size={17}/><input required minLength={6} type={visible?'text':'password'} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Repeat your password"/></div></label>}
  {mode==='login'&&<div className="flex justify-between items-center text-xs"><label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Remember me</label><Link to="/forgot-password" className="text-primary font-semibold">Forgot password?</Link></div>}
  {error&&<p role="alert" className="text-xs text-destructive">{error}</p>}
  <Button type="submit" className="full-action mt-2" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':mode==='signup'?'Create account':mode==='forgot'?'Send reset link':'Reset password'}<ArrowRight/></Button></form>
  {(mode==='login'||mode==='signup')&&<><p className="mt-7 text-center text-xs text-muted-foreground">{mode==='login'?'New to TRAFFIX?':'Already part of the community?'} <Link className="text-primary font-bold" to={mode==='login'?'/signup':'/login'}>{mode==='login'?'Create an account':'Sign in'}</Link></p></>}
</>}
  </section><footer className="auth-footer">© 2026 TRAFFIX · A little community. A better journey.</footer></main>;
}