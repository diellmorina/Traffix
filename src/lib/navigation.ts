export type Place = { name: string; detail: string; lat: number; lon: number; kind?: string };
export type RouteStep = { distance: number; name: string; maneuver: { type: string; modifier?: string; location?: [number, number] } };
export type DrivingRoute = { distance: number; duration: number; geometry: { coordinates: [number, number][] }; legs: { steps: RouteStep[] }[] };
export const originPlace: Place = { name: 'Flatiron Building', detail: '175 5th Avenue, New York', lat: 40.7411, lon: -73.9897 };
export const destinations: Place[] = [
  { name: 'Brooklyn Bridge', detail: 'Landmark · Lower Manhattan', lat: 40.7061, lon: -73.9969, kind: 'landmark' },
  { name: 'Central Park', detail: 'Park · Upper Manhattan', lat: 40.7681, lon: -73.9819, kind: 'park' },
  { name: 'Chelsea Market', detail: 'Food & shopping · Chelsea', lat: 40.7424, lon: -74.0061, kind: 'landmark' },
];
export function formatDistance(meters: number, metric = false) { return metric ? `${(meters / 1000).toFixed(1)} km` : `${(meters / 1609.344).toFixed(1)} mi`; }
export function formatDuration(seconds: number) { return `${Math.max(1, Math.round(seconds / 60))} min`; }
export function stepLabel(step: RouteStep) {
  const road = step.name || 'the road';
  if (step.maneuver.type === 'arrive') return 'Arrive at your destination';
  if (step.maneuver.type === 'depart') return `Head ${step.maneuver.modifier || 'straight'} on ${road}`;
  return `${step.maneuver.type === 'turn' ? 'Turn' : 'Continue'} ${step.maneuver.modifier || 'straight'} onto ${road}`;
}
export async function searchPlaces(query: string): Promise<Place[]> {
  if (query.trim().length < 3) return [];
  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error('Location search is unavailable. Please try again shortly.');
  const rows = await response.json() as { display_name: string; lat: string; lon: string }[];
  return rows.map(row => ({ name: row.display_name.split(',')[0] || row.display_name, detail: row.display_name, lat: Number(row.lat), lon: Number(row.lon) }));
}
export async function getDrivingRoutes(start: Place, end: Place): Promise<DrivingRoute[]> {
  const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start.lon},${start.lat};${end.lon},${end.lat}?overview=full&geometries=geojson&steps=true&alternatives=true`);
  if (!response.ok) throw new Error('Route planning is unavailable. Please try again.');
  const data = await response.json() as { code: string; routes?: DrivingRoute[] };
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No driving route found between these places.');
  return data.routes;
}