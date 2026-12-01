import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ClientOnly, Link } from '@tanstack/react-router';
import { ArrowDownUp, ArrowRight, ArrowUpRight, Bookmark, CarFront, Check, ChevronRight, Clock3, Construction, Flag, Globe2, HelpCircle, Home, Layers, LocateFixed, Map, MapPin, Menu, Minus, Navigation, Plus, Search, Settings2, Shield, TrafficCone, TriangleAlert, UserRound, X, Camera, Building2, Download, ThumbsUp, CircleCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { Brand } from './Brand';
import { useAuth } from './AuthProvider';
import { AccountPanel, type Preferences } from './AccountPanel';
import { formatDistance, formatDuration, getDrivingRoutes, searchPlaces, stepLabel, type DrivingRoute, type Place } from '@/lib/navigation';
import { confirmReport, watchConfirmations, reportCategories, submitReport, watchReports, type ReportCategory, type TrafficReport } from '@/lib/reports';
import { supabase } from '@/integrations/supabase/client';
import { distanceMeters, isOffRoute } from '@/lib/speed';
import type { MapCommand } from './TrafficMap';
import { SpeedPanel } from './SpeedPanel';
const TrafficMap = lazy(()=>import('./TrafficMap'));
type Mode = 'map'|'navigation'|'reports'|'saved'|'recent'|'profile'|'settings';
const categoryIcons = { Police:Shield,'Traffic jam':CarFront,Accident:TriangleAlert,'Road closure':Flag,Hazard:TrafficCone,Construction, 'Speed camera':Camera };
export function TrafficApp({ mode='map' }: { mode?:Mode }) {
  const {user,connected} = useAuth();
  const [sidebarOpen,setSidebarOpen] = useState(false);
  const [start,setStart] = useState<Place|null>(null);
  const [end,setEnd] = useState<Place|null>(null);
  const [startText,setStartText] = useState(''); const [endText,setEndText] = useState('');
  const startManuallyEdited = useRef(false);
  const [userLocation,setUserLocation] = useState<Place|null>(null);
  const [searchText,setSearchText] = useState(''); const [results,setResults] = useState<Place[]|null>(null);
  const [searchTarget,setSearchTarget] = useState<'start'|'end'>('end');
  const [busy,setBusy] = useState(false); const [searchBusy,setSearchBusy] = useState(false);
  const [routes,setRoutes] = useState<DrivingRoute[]>([]); const [selectedRoute,setSelectedRoute] = useState(0);
  const [navigating,setNavigating] = useState(false);
  const [driveStep,setDriveStep] = useState<number|null>(null);
  const [rerouting,setRerouting] = useState(false);
  const driveStepRef = useRef(driveStep);
  driveStepRef.current = driveStep;
  const lastReroute = useRef(0);
  const [installPrompt,setInstallPrompt] = useState<{prompt:()=>Promise<void>}|null>(null);
  const [installHelp,setInstallHelp] = useState(false);
  const [installed,setInstalled] = useState(false);
  const [command,setCommand] = useState<MapCommand|null>(null);
  const [dialog,setDialog] = useState<'report'|'signin'|'help'|null>(null);
  const [category,setCategory] = useState<ReportCategory|null>(null);
  const [reports,setReports] = useState<TrafficReport[]>([]); const [showReports,setShowReports] = useState(true);
  const [pickedReport,setPickedReport] = useState<TrafficReport|null>(null); const [confirmations,setConfirmations] = useState<string[]>([]);
  const [preferences,setPreferences] = useState<Preferences>({metric:false,reportHours:2});
  const [now,setNow] = useState(0);
  function updateStartText(value:string) {
    setStartText(value);
  }
  const acceptCurrentLocation = useCallback((place:Place, explicit=false) => {
    setUserLocation(place);
    if(explicit)startManuallyEdited.current=true;
    if(explicit||!startManuallyEdited.current) {
      setStart(place);
      setStartText(place.name);
      setRoutes([]);
      setNavigating(false);
      setDriveStep(null);
    }
  },[]);
  useEffect(()=>{
    if((mode!=='map'&&mode!=='navigation')||!navigator.geolocation)return;
    let active=true;
    navigator.geolocation.getCurrentPosition(position=>{
      if(!active)return;
      acceptCurrentLocation({name:'Current Location',detail:'Current location',lat:position.coords.latitude,lon:position.coords.longitude});
    },()=>{}, {timeout:10000,maximumAge:60000});
    return()=>{active=false;};
  },[acceptCurrentLocation,mode]);
  useEffect(()=>{
    setNow(Date.now());
    const timer=setInterval(()=>setNow(Date.now()),30000);
    if(!connected)return()=>clearInterval(timer);
    const unsubscribe=watchReports(setReports,()=>toast.error('Community reports could not be loaded.'));
    return()=>{clearInterval(timer);unsubscribe();};
  },[connected]);
  useEffect(()=>{
    if(!user)return;
    void supabase.from('profiles').select('metric,report_hours').eq('id',user.id).maybeSingle().then(({data})=>{if(data)setPreferences({metric:data.metric,reportHours:data.report_hours});});
    return undefined;
  },[user]);
  useEffect(()=>{
    setConfirmations([]);
    if(!pickedReport||!connected)return;
    return watchConfirmations(pickedReport.id,setConfirmations);
  },[pickedReport,connected]);
  useEffect(()=>{
    if(window.matchMedia('(display-mode: standalone)').matches)setInstalled(true);
    const onPrompt=(e:Event)=>{e.preventDefault();setInstallPrompt(e as unknown as {prompt:()=>Promise<void>});};
    const onInstalled=()=>{setInstalled(true);setInstallPrompt(null);};
    window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);
    return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};
  },[]);
  async function install(){ if(installPrompt){await installPrompt.prompt();setInstallPrompt(null);}else setInstallHelp(true); }
  const activeReports=reports.filter(r=>r.expiresAt>now);
  const route=routes[selectedRoute]||null;
  const driveSteps=route?route.legs.flatMap(leg=>leg.steps):[];
  const currentStep=driveStep!==null?driveSteps[driveStep]:undefined;
  const announced=useRef(new Set<string>());
  const speak=useCallback((text:string)=>{try{if('speechSynthesis' in window){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));}}catch{/* voice unavailable */}},[]);
  useEffect(()=>{
    if(driveStep===null||!currentStep)return;
    const loc=currentStep.maneuver.location;
    if(loc)setCommand({action:'focus',place:{name:stepLabel(currentStep),detail:'',lat:loc[1],lon:loc[0]},id:Date.now()});
    if(driveStep===0&&!announced.current.has('start')){announced.current.add('start');speak(stepLabel(currentStep));}
  },[driveStep,route]);
  useEffect(()=>{
    if(driveStep===null){announced.current.clear();return;}
    if(!('geolocation' in navigator)){toast.error('GPS is not available on this device.');return;}
    let active=true, pending=false, offRouteFixes=0;
    const id=navigator.geolocation.watchPosition(pos=>{
      const {latitude,longitude,accuracy}=pos.coords;
      const cur=driveStepRef.current;
      if(!active||cur===null||!route||!end)return;
      setUserLocation({name:'Current Location',detail:'Current location',lat:latitude,lon:longitude});
      if(accuracy>50)return;
      if(distanceMeters(latitude,longitude,end.lat,end.lon)<35){
        driveStepRef.current=null;
        setDriveStep(null);
        speak('You have arrived at your destination');toast.success('You have arrived!');return;
      }
      offRouteFixes=isOffRoute(latitude,longitude,accuracy,route.geometry.coordinates)?offRouteFixes+1:0;
      if(offRouteFixes>=2&&!pending&&Date.now()-lastReroute.current>=15000){
        pending=true;lastReroute.current=Date.now();setRerouting(true);
        speak('Recalculating directions');
        void getDrivingRoutes({name:'Current Location',detail:'Current location',lat:latitude,lon:longitude},end).then(updated=>{
          if(!active||driveStepRef.current===null)return;
          announced.current.clear();
          setRoutes(updated);setSelectedRoute(0);setDriveStep(0);
        }).catch(()=>{if(active)toast.error('Could not recalculate directions. We’ll retry when GPS updates.');})
          .finally(()=>{pending=false;if(active)setRerouting(false);});
      }
      if(pending||offRouteFixes>0)return;
        const next=driveSteps[cur+1];
        const nloc=next?.maneuver.location;
        if(!next||!nloc)return;
        const d=distanceMeters(latitude,longitude,nloc[1],nloc[0]);
        if(d<35){
          driveStepRef.current=cur+1;setDriveStep(cur+1);return;
        }
        const key=`${cur+1}`;
        if(d<200&&!announced.current.has(key)){announced.current.add(key);speak(`In ${Math.round(d/10)*10} meters, ${stepLabel(next)}`);}
    },()=>toast.error('Allow location access so TRAFFIX can guide you.'),{enableHighAccuracy:true,maximumAge:1000});
    return()=>{active=false;navigator.geolocation.clearWatch(id);setRerouting(false);};
  },[driveStep===null,route,end,speak]);
  function control(action:MapCommand['action'],place?:Place) { setCommand({action,...(place?{place}:{}),id:Date.now()}); }
  function pick(place:Place) {
    if(searchTarget==='start'&&results!==null){startManuallyEdited.current=true;setStart(place);updateStartText(place.name);}else{setEnd(place);setEndText(place.name);}
    setResults(null);setSidebarOpen(true);setRoutes([]);setNavigating(false);control('focus',place);
    if(user)void supabase.from('recent_searches').insert({user_id:user.id,name:place.name,detail:place.detail,lat:place.lat,lon:place.lon}).then(({error})=>{if(error)toast.error('Recent search could not be saved.');});
  }
  async function search(text:string,target:'start'|'end'='end') {
    if(text.trim().length<3){toast.error('Enter at least 3 characters to search.');return;}
    setSearchTarget(target);setSearchBusy(true);setSidebarOpen(true);
    try{setResults(await searchPlaces(text));}catch(e){toast.error(e instanceof Error?e.message:'Search failed.');}finally{setSearchBusy(false);}
  }
  async function plan(event?:FormEvent) {
    event?.preventDefault();setBusy(true);setNavigating(false);
    try{
      let starting:Place;
      let ending=end;
      if(startText.trim()&&start&&startText===start.name)starting=start;
      else if(startText.trim()){const found=await searchPlaces(startText);const first=found[0];if(!first)throw new Error('Starting location not found.');starting=first;setStart(first);updateStartText(first.name);}
      else throw new Error('Choose a starting point or use your current location.');
      if(!ending||endText!==ending.name){const found=await searchPlaces(endText);const first=found[0];if(!first)throw new Error('Destination not found.');ending=first;setEnd(first);setEndText(first.name);}
      setDriveStep(null);setRoutes(await getDrivingRoutes(starting,ending));setSelectedRoute(0);setSidebarOpen(true);setResults(null);
    }catch(e){toast.error(e instanceof Error?e.message:'Could not plan this drive.');}finally{setBusy(false);}
  }
  async function save(place:Place,label?:string) {
    if(!user){setDialog('signin');return;}
    try{const {error}=await supabase.from('saved_places').insert({user_id:user.id,name:label||place.name,detail:place.detail,lat:place.lat,lon:place.lon});if(error)throw error;toast.success(`${label||place.name} saved.`);}catch{toast.error('Could not save this place.');}
  }
  async function report() {
    if(!category)return;if(!user){setDialog('signin');return;}
    const place=end||start;
    if(!place){toast.error('Choose a location on the map before reporting.');return;}
    setBusy(true);
    try{await submitReport(category,place,user.id,preferences.reportHours);setDialog(null);setCategory(null);toast.success('Thanks! Your report is now shared with the community.');}catch(e){toast.error(e instanceof Error?e.message:'Could not share report.');}finally{setBusy(false);}
  }
  const isDrive=mode==='map'||mode==='navigation';
  return <div className="traffix-shell"><header className="app-header"><Link to="/" aria-label="TRAFFIX home"><Brand/></Link><nav className="header-links flex gap-8 text-xs font-semibold"><Link to="/" className={isDrive?'text-primary':'text-muted-foreground'}>Live map</Link><Link to="/reports" className={mode==='reports'?'text-primary':'text-muted-foreground'}>Community</Link><Link to="/saved" className={mode==='saved'?'text-primary':'text-muted-foreground'}>Saved places</Link></nav><div className="flex items-center gap-3"><Button variant="ghost" size="icon" asChild title="Settings"><Link to="/settings" aria-label="Settings"><Settings2/></Link></Button><Button className="header-signin" variant="outline" asChild><Link to={user?'/profile':'/login'}><UserRound/>{user?(user.user_metadata?.['full_name'] as string|undefined)?.split(' ')[0]||'My account':'Sign in'}</Link></Button></div></header>
  <div className="app-body"><aside className={`drive-sidebar ${sidebarOpen?'':'mobile-hidden'}`}><div className="nav-tabs"><Button asChild variant="ghost" className="nav-tab" data-active={isDrive}><Link to="/navigation"><CarFront/>Drive</Link></Button><Button asChild variant="ghost" className="nav-tab" data-active={mode==='saved'}><Link to="/saved"><Bookmark/>Saved</Link></Button><Button asChild variant="ghost" className="nav-tab" data-active={mode==='recent'}><Link to="/recent"><Clock3/>Recent</Link></Button><Button onClick={()=>setSidebarOpen(false)} variant="ghost" size="icon" className="md:hidden" aria-label="Close panel"><X/></Button></div>
  <div className="sidebar-content">{isDrive?<><p className="eyebrow">Good roads ahead</p><h1 className="panel-title">Where are we<br/>headed?</h1><p className="text-muted-foreground text-xs mt-3">Your next great drive starts here.</p><form onSubmit={plan}><div className="route-inputs"><label className="location-field"><span className="field-symbol"/><input aria-label="Starting location" value={startText} onChange={e=>{setStart(null);startManuallyEdited.current=true;updateStartText(e.target.value);}} onKeyDown={e=>{if(e.key==='Enter'&&startText!==start?.name){e.preventDefault();void search(startText,'start');}}} placeholder="Search starting point or use current location"/><Button type="button" size="icon" variant="ghost" aria-label="Use my current location" title="Use my current location" onClick={()=>control('locate')}><LocateFixed className="text-muted-foreground"/></Button></label><label className="location-field"><span className="field-symbol destination"/><input aria-label="Destination" placeholder="Where do you want to go?" value={endText} onChange={e=>setEndText(e.target.value)}/><Button type="button" variant="ghost" size="icon" title="Swap locations" aria-label="Swap starting point and destination" disabled={!end||!start} onClick={()=>{if(!end||!start)return;const previousStart=start;setStart(end);startManuallyEdited.current=true;updateStartText(end.name);setEnd(previousStart);setEndText(previousStart.name);setRoutes([]);}}><ArrowDownUp className="text-muted-foreground"/></Button></label></div><Button type="submit" className="full-action" disabled={busy||endText.trim().length<3}>{busy?'Finding your way…':'Get directions'}<ArrowRight/></Button></form>
  {searchBusy&&<p className="mt-5 text-xs text-muted-foreground">Searching places…</p>}
  {results!==null?<section className="mt-6"><div className="flex justify-between items-center"><p className="eyebrow">Search results</p><Button variant="ghost" size="icon" aria-label="Close search results" onClick={()=>setResults(null)}><X/></Button></div>{results.length?results.map(place=><Button key={`${place.lat}_${place.lon}`} variant="ghost" className="search-result" onClick={()=>pick(place)}><MapPin className="text-primary"/><span><strong>{place.name}</strong><span className="block text-muted-foreground text-[10px] mt-1">{place.detail}</span></span><ChevronRight className="ml-auto shrink-0"/></Button>):<p className="text-xs text-muted-foreground mt-4">No places found. Try a different address.</p>}</section>:route?<section className="mt-6"><div className="flex justify-between items-center"><p className="eyebrow">{navigating?'Turn-by-turn directions':'Suggested routes'}</p><Button variant="ghost" size="icon" title="Save destination" aria-label="Save destination" onClick={()=>end&&void save(end)}><Bookmark/></Button></div>{routes.map((r,index)=><Button variant="ghost" key={index} className={`route-card w-full h-auto justify-between ${index===selectedRoute?'active':''}`} onClick={()=>{setSelectedRoute(index);setNavigating(false);setDriveStep(null);}}><span className="text-left"><strong className="text-lg">{formatDuration(r.duration)}</strong><span className="block text-[10px] text-muted-foreground mt-1">{index===0?'Recommended route':'Alternative route'} · {formatDistance(r.distance,preferences.metric)}</span></span>{index===selectedRoute?<CircleCheck className="text-primary"/>:<ChevronRight/>}</Button>)}<p className="text-[10px] text-muted-foreground leading-relaxed mb-3">Travel time is an estimate and does not include live road traffic.</p><Button className="full-action" onClick={()=>{setDriveStep(driveStep===null?0:null);setSidebarOpen(false);}}><CarFront/>{driveStep===null?'Start drive':'End drive'}</Button><Button variant="outline" className="full-action" onClick={()=>setNavigating(!navigating)}><Navigation/>{navigating?'Hide directions':'View directions'}</Button>{navigating&&route.legs.flatMap(leg=>leg.steps).map((step,index)=><div className="step-item" key={index}><ArrowUpRight className="size-4 shrink-0 text-primary"/><span>{stepLabel(step)}<small className="block text-muted-foreground mt-1">{formatDistance(step.distance,preferences.metric)}</small></span></div>)}</section>:<><div className="place-shortcuts"><Button variant="outline" className="place-shortcut" onClick={()=>end?void save(end,'Home'):setDialog('signin')}><span className="shortcut-icon"><Home/></span><span className="text-left"><strong className="block text-xs">Home</strong><small className="text-[10px] font-normal text-muted-foreground">Add a place</small></span><Plus className="ml-auto text-muted-foreground"/></Button><Button variant="outline" className="place-shortcut" onClick={()=>end?void save(end,'Work'):setDialog('signin')}><span className="shortcut-icon"><Building2/></span><span className="text-left"><strong className="block text-xs">Work</strong><small className="text-[10px] font-normal text-muted-foreground">Add a place</small></span><Plus className="ml-auto text-muted-foreground"/></Button></div><div className="empty-state"><MapPin/><h2>Explore nearby</h2><p>Search for a place or select a point on the map.</p></div><div className="community-note"><span className="community-note-icon"><Shield size={23}/></span><div><h2 className="font-bold text-xs">Better together.</h2><p className="text-[10px] leading-relaxed text-muted-foreground mt-1.5">A heads-up from one driver.<br/>A smoother road for everyone.</p><Button asChild variant="link" className="h-auto p-0 mt-2 text-[10px]"><Link to="/reports">Meet your community<ArrowRight/></Link></Button></div></div></>}
  </>:mode==='reports'?<><p className="eyebrow">A heads-up goes a long way</p><h1 className="panel-title">On the road.</h1><p className="text-xs text-muted-foreground mt-3 mb-6">{activeReports.length} active community reports</p>{!connected?<div className="empty-state"><Shield/><h2>Your community is on its way</h2><p>Shared reports are loading.</p></div>:activeReports.length?activeReports.map(r=>{const Icon=categoryIcons[r.category];return <Button key={r.id} className="search-result" variant="ghost" onClick={()=>{setPickedReport(r);control('focus',{name:r.placeName,detail:r.category,lat:r.lat,lon:r.lon});}}><Icon className="text-warning"/><span><strong>{r.category}</strong><span className="block text-muted-foreground text-[10px] mt-1">{r.placeName}</span></span><ChevronRight className="ml-auto"/></Button>;}):<div className="empty-state"><CircleCheck/><h2>No reports nearby</h2><p>Be the first to share a heads-up.</p></div>}<Button className="full-action mt-5" onClick={()=>setDialog('report')}><Plus/>Report something</Button></>:<AccountPanel mode={mode} onPick={pick} preferences={preferences} onPreferences={setPreferences}/>}
  </div><footer className="sidebar-footer"><span className="flex items-center gap-2"><Globe2 className="size-3.5"/>Find your way, together.</span><Button aria-label="About TRAFFIX" title="About TRAFFIX" size="icon" variant="ghost" className="size-6" onClick={()=>setDialog('help')}><HelpCircle/></Button></footer></aside>
  <main className="map-area"><SpeedPanel reports={activeReports} metric={preferences.metric} active={driveStep!==null}/><ClientOnly fallback={<div className="map-loading"><Map size={30}/><span>Finding your way…</span></div>}><Suspense fallback={<div className="map-loading"><Map size={30}/><span>Loading map…</span></div>}><TrafficMap command={command} route={route} selectedPlace={end} userLocation={userLocation} reports={showReports?activeReports:[]} onReportPick={setPickedReport} onPick={pick} onLocation={place=>{acceptCurrentLocation(place,true);toast.success('Starting point set to your current location.');}} onError={message=>toast.error(message)}/></Suspense></ClientOnly>
  {currentStep&&driveStep!==null&&<div className="drive-banner" role="status"><ArrowUpRight className="size-7 shrink-0"/><div className="flex-1 min-w-0"><strong className="block text-sm">{rerouting?'Recalculating directions…':stepLabel(currentStep)}</strong><small className="opacity-80">Step {driveStep+1} of {driveSteps.length} · {formatDistance(currentStep.distance,preferences.metric)}</small></div><Button size="icon" variant="secondary" aria-label="End drive" onClick={()=>setDriveStep(null)}><X/></Button></div>}
  <form className="map-search" onSubmit={e=>{e.preventDefault();void search(searchText);}}><Search className="size-4 shrink-0 text-muted-foreground"/><input aria-label="Search the map" placeholder="Search the map" value={searchText} onChange={e=>setSearchText(e.target.value)}/><Button type="submit" aria-label="Search places" variant="ghost" size="icon" className="size-7" disabled={searchBusy}><ArrowRight/></Button></form><div className="map-status"><span className="status-dot"/>{connected?'Community connected':'Explore nearby'}</div>
  <div className="map-controls"><Button className="map-control" variant="outline" size="icon" title="Show community reports" aria-label="Toggle community reports" aria-pressed={showReports} onClick={()=>setShowReports(!showReports)}><Layers className={showReports?'text-primary':''}/></Button><Button className="map-control" variant="outline" size="icon" title="Use my current location" aria-label="Use my current location" onClick={()=>control('locate')}><LocateFixed/></Button><div className="zoom-controls"><Button className="map-control" variant="ghost" size="icon" title="Zoom in" aria-label="Zoom in" onClick={()=>control('in')}><Plus/></Button><Button className="map-control" variant="ghost" size="icon" title="Zoom out" aria-label="Zoom out" onClick={()=>control('out')}><Minus/></Button></div></div>
  <div className="map-bottom-label"><MapPin className="size-4 text-primary"/><span><strong className="block">{end?end.name:userLocation?.name||'Choose a destination'}</strong><span className="text-muted-foreground text-[10px]">{end?'Destination selected':userLocation?'Current location':'Search for a place or use your location'}</span></span></div>{!installed&&<Button className="install-button" variant="outline" onClick={()=>void install()}><Download/>Add to home screen</Button>}<Button className="report-button" onClick={()=>{setCategory(null);setDialog('report');}}><Plus/>Report</Button></main></div>
  <nav className="mobile-nav"><Button variant="ghost" onClick={()=>setSidebarOpen(false)} className="text-primary"><Map/>Map</Button><Button variant="ghost" onClick={()=>setSidebarOpen(!sidebarOpen)}><Navigation/>Drive</Button><Button variant="ghost" asChild><Link to="/reports" onClick={()=>setSidebarOpen(true)}><Shield/>Reports</Link></Button><Button variant="ghost" asChild><Link to="/profile" onClick={()=>setSidebarOpen(true)}><UserRound/>Account</Link></Button></nav>
  <Dialog open={dialog!==null} onOpenChange={open=>{if(!open)setDialog(null);}}><DialogContent><DialogTitle>{dialog==='report'?'What’s happening?':dialog==='signin'?'Your road. Your community.':'Hello, we’re TRAFFIX.'}</DialogTitle><DialogDescription>{dialog==='report'?'A quick heads-up can make someone’s drive better.':dialog==='signin'?'Sign in to save your places and share road reports.':'Find your way, together.'}</DialogDescription>{dialog==='report'?<><div className="report-grid">{reportCategories.map(c=>{const Icon=categoryIcons[c];return <Button key={c} variant={category===c?'secondary':'outline'} className="report-category" onClick={()=>setCategory(c)} aria-pressed={category===c}><Icon/>{c}</Button>;})}</div><p className="text-xs text-muted-foreground flex items-center gap-2"><MapPin size={14}/>At {end?.name||start?.name||'Choose a location'}</p><p className="text-[10px] text-muted-foreground">Expires in {preferences.reportHours} hours · Change in settings</p><Button disabled={!category||busy||!connected} className="full-action" onClick={report}>{busy?'Sharing…':'Share report'}<ArrowRight/></Button></>:dialog==='signin'?<><Button asChild className="full-action"><Link to="/login">Sign in<ArrowRight/></Link></Button><Button asChild variant="outline" className="full-action"><Link to="/signup">Create an account</Link></Button></>:<p className="text-sm text-muted-foreground leading-relaxed">TRAFFIX brings drivers together with maps, driving routes, and community road reports. Maps © OpenStreetMap contributors. Driving routes by OSRM. Route estimates do not include live congestion. Always follow road signs and local traffic laws.</p>}</DialogContent></Dialog>
  <Dialog open={installHelp} onOpenChange={setInstallHelp}><DialogContent><DialogTitle>Add TRAFFIX to your home screen</DialogTitle><DialogDescription>Open TRAFFIX like an app, right from your phone.</DialogDescription><div className="text-sm text-muted-foreground space-y-3 leading-relaxed"><p><strong className="text-foreground">iPhone / iPad (Safari):</strong> tap the Share button, then “Add to Home Screen”.</p><p><strong className="text-foreground">Android (Chrome):</strong> tap the ⋮ menu, then “Install app” or “Add to Home screen”.</p><p><strong className="text-foreground">Computer (Chrome / Edge):</strong> click the install icon in the address bar.</p></div></DialogContent></Dialog>
  <Dialog open={pickedReport!==null} onOpenChange={open=>{if(!open)setPickedReport(null);}}><DialogContent><DialogTitle>{pickedReport?.category||'Traffic report'}</DialogTitle><DialogDescription>{pickedReport?.placeName}</DialogDescription><div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 size={14}/>{pickedReport?.createdAt?`${Math.max(1,Math.round((now-pickedReport.createdAt)/60000))} min ago`:'Just reported'} · {confirmations.length} confirmations</div><Button disabled={!!user&&confirmations.includes(user.id)} onClick={async()=>{if(!user){setPickedReport(null);setDialog('signin');return;}if(!pickedReport)return;try{await confirmReport(pickedReport.id,user.id);toast.success('Thanks for confirming.');}catch{toast.error('Could not confirm. You may have already confirmed this report.');}}}><ThumbsUp/>{user&&confirmations.includes(user.id)?'Confirmed':'Still there'}</Button></DialogContent></Dialog>
  </div>;
}