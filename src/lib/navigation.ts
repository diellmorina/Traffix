export type Place = { name: string; detail: string; lat: number; lon: number; kind?: string };
export type RouteStep = { distance: number; name: string; maneuver: { type: string; modifier?: string; location?: [number, number] } };
export type DrivingRoute = { distance: number; duration: number; geometry: { coordinates: [number, number][] }; legs: { steps: RouteStep[] }[] };
export async function getDrivingRoutes(start: Place, end: Place): Promise<DrivingRoute[]> {
  const response = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${start.lon},${start.lat};${end.lon},${end.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`,
  );
  if (!response.ok) throw new Error('Route planning is unavailable. Please try again.');
  const data = (await response.json()) as { code: string; routes?: DrivingRoute[] };
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No driving route found between these places.');
  return data.routes;
}
export function formatDistance(meters: number, metric = false) { return metric ? `${(meters / 1000).toFixed(1)} km` : `${(meters / 1609.344).toFixed(1)} mi`; }
export function formatDuration(seconds: number) { return `${Math.max(1, Math.round(seconds / 60))} min`; }
export function stepLabel(step: RouteStep) {
  const road = step.name || 'the road';
  if (step.maneuver.type === 'arrive') return 'Arrive at your destination';
  if (step.maneuver.type === 'depart') return `Head ${step.maneuver.modifier || 'straight'} on ${road}`;
  return `${step.maneuver.type === 'turn' ? 'Turn' : 'Continue'} ${step.maneuver.modifier || 'straight'} onto ${road}`;
}
type PhotonFeature = { properties: { name?: string; street?: string; housenumber?: string; city?: string; district?: string; country?: string; osm_value?: string }; geometry: { coordinates: [number, number] } };
async function photon(query: string): Promise<Place[]> {
  const r = await fetch(`https://photon.komoot.io/api/?limit=8&q=${encodeURIComponent(query)}`);
  if (!r.ok) return [];
  const data = await r.json() as { features: PhotonFeature[] };
  return data.features.map(f => { const p = f.properties; const [lon, lat] = f.geometry.coordinates;
    const detail = [p.street && `${p.street}${p.housenumber ? ' ' + p.housenumber : ''}`, p.district, p.city, p.country].filter(Boolean).join(', ');
    return { name: p.name || p.street || p.city || 'Place', detail, lat, lon, ...(p.osm_value ? { kind: p.osm_value } : {}) }; });
}
async function nominatim(query: string): Promise<Place[]> {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`);
  if (!r.ok) return [];
  const rows = await r.json() as { display_name: string; lat: string; lon: string }[];
  return rows.map(row => ({ name: row.display_name.split(',')[0] || row.display_name, detail: row.display_name, lat: Number(row.lat), lon: Number(row.lon) }));
}
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Rank places by how many query words appear in their name/detail. */
export function rankPlaces(query: string, places: Place[]): Place[] {
  const words = norm(query).split(/\s+/).filter(w => w.length > 1);
  const seen = new Set<string>();
  return places.filter(p => { const k = `${p.lat.toFixed(4)}_${p.lon.toFixed(4)}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .map((p, i) => { const text = norm(`${p.name} ${p.detail}`); return { p, i, score: words.filter(w => text.includes(w)).length }; })
    .sort((a, b) => b.score - a.score || a.i - b.i).map(x => x.p);
}
export async function searchPlaces(query: string): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const settled = await Promise.allSettled([photon(q), nominatim(q)]);
  let all = settled.flatMap(s => s.status === 'fulfilled' ? s.value : []);
  if (settled.every(s => s.status === 'rejected')) throw new Error('Location search is unavailable. Please try again shortly.');
  const words = q.split(/\s+/);
  if (all.length === 0 && words.length > 1) all = await nominatim(words.slice(0, -1).join(' ')).catch(() => []);
  return rankPlaces(q, all).slice(0, 8);
}

const SQ_DIR: Record<string, string> = { left: 'majtas', right: 'djathtas', 'slight left': 'lehtë majtas', 'slight right': 'lehtë djathtas', 'sharp left': 'fort majtas', 'sharp right': 'fort djathtas', straight: 'drejt', uturn: 'kthehu prapa' };
/** Albanian spoken instruction for a route step. */
export function stepLabelSq(step: RouteStep) {
  const road = step.name ? ` në ${step.name}` : '';
  const dir = SQ_DIR[step.maneuver.modifier || 'straight'] || 'drejt';
  if (step.maneuver.type === 'arrive') return 'Mbërritët në destinacion';
  if (step.maneuver.type === 'depart') return `Nisuni ${dir}${road}`;
  if (step.maneuver.type.includes('roundabout') || step.maneuver.type === 'rotary') return `Në rrethrrotullim, dilni${road}`;
  return `${step.maneuver.type === 'turn' ? 'Kthehuni' : 'Vazhdoni'} ${dir}${road}`;
}
