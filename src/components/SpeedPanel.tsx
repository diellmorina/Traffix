import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Gauge } from 'lucide-react';
import type { TrafficReport } from '@/lib/reports';
import { distanceMeters } from '@/lib/speed';
import { playHazardChime } from '@/lib/audio';

const ALERT_CATEGORIES = new Set(['Police', 'Speed camera', 'Accident']);
type SimulatedPosition = { lat: number; lon: number; speedMps: number };

export function SpeedPanel({ reports, metric, active, simulation = null }: { reports: TrafficReport[]; metric: boolean; active: boolean; simulation?: SimulatedPosition | null }) {
  const [speed, setSpeed] = useState<number | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const alerted = useRef(new Set<string>());
  const reportsRef = useRef(reports);
  reportsRef.current = reports;
  const updateAlerts = useCallback((lat: number, lon: number) => {
    const near = reportsRef.current.filter(report =>
      ALERT_CATEGORIES.has(report.category) && distanceMeters(lat, lon, report.lat, report.lon) < 500,
    );
    setWarning(near[0] ? `${near[0].category} ahead` : null);
    for (const report of near) {
      if (alerted.current.has(report.id)) continue;
      alerted.current.add(report.id);
      toast.warning(`${report.category} reported ahead`, { description: report.placeName });
      playHazardChime();
    }
  }, []);

  useEffect(() => {
    if (active) return;
    alerted.current.clear();
    setSpeed(null);
    setWarning(null);
  }, [active]);

  useEffect(() => {
    if (!active || simulation || !('geolocation' in navigator)) return;
    const id = navigator.geolocation.watchPosition(pos => {
      setSpeed(pos.coords.speed ?? 0);
      updateAlerts(pos.coords.latitude, pos.coords.longitude);
    }, () => {
      setSpeed(null);
    }, { enableHighAccuracy: true, maximumAge: 1000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [active, Boolean(simulation), updateAlerts]);

  useEffect(() => {
    if (!active || !simulation) return;
    setSpeed(simulation.speedMps);
    updateAlerts(simulation.lat, simulation.lon);
  }, [active, simulation?.lat, simulation?.lon, simulation?.speedMps, updateAlerts]);

  if (!active) return null;
  const value = speed === null ? '--' : Math.round(speed * (metric ? 3.6 : 2.23694));
  return <div className={`speed-panel ${warning ? 'warn' : ''}`} role="status" aria-label="Current speed">
    <Gauge className="size-4" /><strong>{value}</strong><small>{metric ? 'km/h' : 'mph'}</small>
    {warning && <span className="speed-warning">{warning}</span>}
  </div>;
}
