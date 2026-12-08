import { useEffect } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, ArrowUpRight, Navigation, ShieldCheck, Volume2, MapPin, Gauge, Smartphone, Check, Route } from 'lucide-react';
import { Brand } from './Brand';
import { isInstalledApp } from '@/lib/installed-app';

const features = [
  { icon: Volume2, number: '01', title: 'Your next turn. Right on time.', text: 'GPS-based voice guidance speaks as you approach your turn, not before you need it.' },
  { icon: ShieldCheck, number: '02', title: 'A heads-up from the community.', text: 'Share road hazards, traffic, and speed camera reports. Confirm what you see and help the next driver.' },
  { icon: Gauge, number: '03', title: 'Stay aware. Drive confidently.', text: 'See your speed and get nearby police and speed camera warnings while you drive.' },
];

export function Showcase() {
  const navigate = useNavigate();
  useEffect(() => {
    const ios = navigator as Navigator & { standalone?: boolean };
    if (isInstalledApp(window.matchMedia('(display-mode: standalone)').matches, ios.standalone)) {
      void navigate({ to: '/navigation', replace: true });
    }
  }, [navigate]);
  return <div className="showcase">
    <header className="showcase-header"><Link to="/" aria-label="TRAFFIX home"><Brand /></Link><nav aria-label="Showcase navigation"><a href="#features">Why TRAFFIX</a><Link to="/navigation" className="showcase-small-cta">Open map <ArrowUpRight size={17}/></Link></nav></header>
    <main>
      <section className="showcase-intro">
        <div className="showcase-copy"><span className="showcase-kicker"><span/> GOOD ROADS START HERE</span><h1>Less guesswork.<br/>More <span>good roads.</span></h1><p>Your everyday drive, a little smarter. Find your way with GPS voice guidance and a community that looks out for you.</p><div className="showcase-actions"><Link to="/navigation" className="showcase-cta">Launch live map <ArrowRight size={20}/></Link><a href="#features" className="showcase-secondary">Explore the features <ArrowUpRight size={18}/></a></div><div className="showcase-assurances"><span><Check size={15}/> Free to explore</span><span><Check size={15}/> No download needed</span></div></div>
        <div className="showcase-visual" aria-label="Illustration of TRAFFIX route guidance">
          <div className="showcase-map-art" aria-hidden="true"><svg viewBox="0 0 560 540" preserveAspectRatio="xMidYMid slice"><path className="showcase-water" d="M430 -20 C350 110 520 200 440 300 S330 440 490 580 H600 V-20Z"/><g className="showcase-roads"><path d="M-20 90L600 200M-20 270L600 380M-20 440L600 550M75-20L10 570M260-20L175 570M420-20L320 570"/><path d="M-20 90L600 200M-20 270L600 380M-20 440L600 550M75-20L10 570M260-20L175 570M420-20L320 570" className="showcase-road-center"/></g><path className="showcase-route-shadow" d="M180 465L205 310L375 341L395 224L265 202L280 95"/><path className="showcase-route" d="M180 465L205 310L375 341L395 224L265 202L280 95"/><circle cx="280" cy="95" r="12" className="showcase-destination"/><circle cx="205" cy="310" r="27" className="showcase-location-halo"/><path d="M205 290l-13 30 13-6 13 6z" className="showcase-location"/></svg></div>
          <div className="showcase-turn"><span><ArrowUpRight size={30}/></span><div><small>Coming up in 150 m</small><strong>Turn right</strong></div><Volume2 size={21}/></div>
          <div className="showcase-hazard"><ShieldCheck size={22}/><div><strong>Community heads-up</strong><small>Speed camera ahead</small></div></div>
          <div className="showcase-speed"><strong>48</strong><span>km/h</span></div>
          <div className="showcase-trip"><span><Navigation size={19}/> Your next adventure</span><strong>One turn at a time.</strong><small>Illustrative preview · not a live route</small></div>
        </div>
      </section>
      <div className="showcase-strip"><span><Route/> Routes that get you there</span><span><Volume2/> Guidance that keeps up</span><span><ShieldCheck/> Better together</span></div>
      <section className="showcase-features" id="features"><div className="showcase-section-heading"><span className="showcase-kicker">BUILT FOR THE ROAD AHEAD</span><h2>A little guidance.<br/>A lot more confidence.</h2><p>Everything you need for the drive. Nothing getting in your way.</p></div><div className="showcase-feature-grid">{features.map(({icon: Icon,number,title,text})=><article key={number}><div className="showcase-feature-top"><Icon size={25}/><span>{number}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="showcase-install"><div className="showcase-install-icon"><Smartphone size={34}/></div><div><span className="showcase-kicker">YOUR CO-PILOT, ONE TAP AWAY</span><h2>From your home screen<br/>straight to the road.</h2><p>Open the map and choose “Add to home screen”. Launch the installed app directly into navigation — no showcase, no extra steps.</p></div><Link to="/navigation" className="showcase-cta">Get on the road <ArrowRight size={20}/></Link></section>
    </main><footer className="showcase-footer"><Brand/><p>A heads-up from one driver. A better road for everyone.</p><span>Drive safely. Stay aware.</span></footer>
  </div>;
}
