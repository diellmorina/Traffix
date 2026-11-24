import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Gauge } from 'lucide-react';
import type { TrafficReport } from '@/lib/reports';
import { distanceMeters } from '@/lib/speed';

const ALERT_CATEGORIES = new Set(['Police', 'Camera', 'Speed camera']);

export function SpeedPanel({ reports, metric, active }: { reports: TrafficReport[]; metric: boolean; active: boolean }) {
  const [speed, setSpeed] = useState<number | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const alerted = useRef(new Set<string>());
  const reportsRef = useRef(reports); reportsRef.current = reports;
  useEffect(() => {
    if (!active || !('geolocation' in navigator)) return;
    const id = navigator.geolocation.watchPosition(pos => {
      setSpeed(pos.coords.speed ?? 0);
      const near = reportsRef.current.filter(r => ALERT_CATEGORIES.has(r.category) && distanceMeters(pos.coords.latitude, pos.coords.longitude, r.lat, r.lon) < 500);
      setWarning(near[0] ? `${near[0].category} ahead` : null);
      for (const r of near) if (!alerted.current.has(r.id)) {
        alerted.current.add(r.id);
        toast.warning(`${r.category} reported ahead`, { description: r.placeName });
        try { const ctx = new AudioContext(); const o = ctx.createOscillator(); o.frequency.value = 880; o.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25); } catch { /* audio unavailable */ }
      }
    }, () => setSpeed(null), { enableHighAccuracy: true, maximumAge: 1000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [active]);
  if (!active) return null;
  const value = speed === null ? '--' : Math.round(speed * (metric ? 3.6 : 2.23694));
  return <div className={`speed-panel ${warning ? 'warn' : ''}`} role="status" aria-label="Current speed">
    <Gauge className="size-4" /><strong>{value}</strong><small>{metric ? 'km/h' : 'mph'}</small>
    {warning && <span className="speed-warning">{warning}</span>}
  </div>;
}
