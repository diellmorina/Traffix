import type { DrivingRoute, Place } from './navigation';
import type { TrafficReport } from './reports';
import { distanceMeters } from './speed';

export const DEMO_START: Place = {
  name: 'Shkolla Digjitale',
  detail: 'Rruga De Rada, Prizren, Kosovo',
  lat: 42.213156,
  lon: 20.72927,
};

export const DEMO_DESTINATION: Place = {
  name: 'ABI Çarshia',
  detail: 'Prizren, Kosovo',
  lat: 42.21617,
  lon: 20.722917,
};

// Real OSRM car route (respects one-way streets).
const demoCoordinates: [number, number][] = [[20.72927, 42.213156], [20.729393, 42.213212], [20.729604, 42.213325], [20.729719, 42.213375], [20.729776, 42.213388], [20.730694, 42.213596], [20.730949, 42.213129], [20.731074, 42.212937], [20.731211, 42.212655], [20.731413, 42.212278], [20.731449, 42.212204], [20.731622, 42.211844], [20.731658, 42.211757], [20.731678, 42.211719], [20.731794, 42.211475], [20.731945, 42.211171], [20.73214, 42.210767], [20.73213, 42.210728], [20.732101, 42.210676], [20.732059, 42.210639], [20.73202, 42.210616], [20.732001, 42.210602], [20.73164, 42.210641], [20.731523, 42.210649], [20.731409, 42.210639], [20.731327, 42.210623], [20.731223, 42.210586], [20.731126, 42.210535], [20.730939, 42.210438], [20.730689, 42.210299], [20.730392, 42.210129], [20.730091, 42.209958], [20.729971, 42.209896], [20.729806, 42.209822], [20.729731, 42.209792], [20.729538, 42.209728], [20.728596, 42.209456], [20.728233, 42.209351], [20.727942, 42.209267], [20.727194, 42.209061], [20.727185, 42.209077], [20.727168, 42.209092], [20.727146, 42.209102], [20.727063, 42.209277], [20.726987, 42.209442], [20.726923, 42.209599], [20.726905, 42.209656], [20.726859, 42.209842], [20.726832, 42.210032], [20.726805, 42.210232], [20.726785, 42.210472], [20.726774, 42.21065], [20.726755, 42.210958], [20.726724, 42.211547], [20.726699, 42.212013], [20.726643, 42.212618], [20.726569, 42.213261], [20.726582, 42.213276], [20.726587, 42.213293], [20.726584, 42.213311], [20.726578, 42.213318], [20.726568, 42.213526], [20.726494, 42.214167], [20.726453, 42.21469], [20.726411, 42.215201], [20.726379, 42.215466], [20.726347, 42.215734], [20.726355, 42.215746], [20.726357, 42.21576], [20.726352, 42.215773], [20.726324, 42.216057], [20.726239, 42.216903], [20.726211, 42.216996], [20.726169, 42.217139], [20.726071, 42.217394], [20.726026, 42.217516], [20.72597, 42.217641], [20.72591, 42.217753], [20.725831, 42.217879], [20.725755, 42.217996], [20.725699, 42.218089], [20.72567, 42.218157], [20.725672, 42.218191], [20.725661, 42.218223], [20.725639, 42.218253], [20.725607, 42.218277], [20.725559, 42.218297], [20.725505, 42.218304], [20.725451, 42.218298], [20.725402, 42.218281], [20.725361, 42.21825], [20.725336, 42.218212], [20.72533, 42.21817], [20.725343, 42.218128], [20.725374, 42.218092], [20.725419, 42.218066], [20.725474, 42.218052], [20.725537, 42.218023], [20.725535, 42.21791], [20.725531, 42.21778], [20.725535, 42.217713], [20.725547, 42.217516], [20.724714, 42.217543], [20.72384, 42.217571], [20.723746, 42.217556], [20.723691, 42.217506], [20.723655, 42.217397], [20.723233, 42.217401], [20.722909, 42.217419], [20.722852, 42.217394], [20.722811, 42.217359], [20.722792, 42.217069], [20.722779, 42.217037], [20.722729, 42.21702], [20.722328, 42.217018], [20.722291, 42.217008], [20.722269, 42.21698], [20.722247, 42.216897], [20.72232, 42.216588], [20.722373, 42.216516], [20.722917, 42.21617]];

const routeDistance = (coordinates: [number, number][]) =>
  coordinates.slice(1).reduce((total, point, index) => {
    const previous = coordinates[index];
    return previous ? total + distanceMeters(previous[1], previous[0], point[1], point[0]) : total;
  }, 0);

export const DEMO_ROUTE: DrivingRoute = {
  distance: routeDistance(demoCoordinates),
  duration: routeDistance(demoCoordinates) / (50 / 3.6),
  geometry: { coordinates: demoCoordinates },
  legs: [{ steps: [{"distance": 128, "name": "Rruga De Rada", "maneuver": {"type": "depart", "location": [20.72927, 42.213156], "modifier": "right"}}, {"distance": 336, "name": "Ibrahim Rugova", "maneuver": {"type": "continue", "location": [20.730694, 42.213596], "modifier": "right"}}, {"distance": 22, "name": "Viliam Vokeri", "maneuver": {"type": "turn", "location": [20.73214, 42.210767], "modifier": "right"}}, {"distance": 442, "name": "Viliam Vokeri", "maneuver": {"type": "continue", "location": [20.732001, 42.210602], "modifier": "right"}}, {"distance": 6, "name": "Ekrem Rexha", "maneuver": {"type": "roundabout", "location": [20.727194, 42.209061], "modifier": "right"}}, {"distance": 466, "name": "Ekrem Rexha", "maneuver": {"type": "exit roundabout", "location": [20.727146, 42.209102], "modifier": "slight right"}}, {"distance": 7, "name": "Ekrem Rexha", "maneuver": {"type": "roundabout", "location": [20.726569, 42.213261], "modifier": "slight right"}}, {"distance": 269, "name": "Ekrem Rexha", "maneuver": {"type": "exit roundabout", "location": [20.726578, 42.213318], "modifier": "straight"}}, {"distance": 5, "name": "Ekrem Rexha", "maneuver": {"type": "roundabout", "location": [20.726347, 42.215734], "modifier": "slight right"}}, {"distance": 273, "name": "Ekrem Rexha", "maneuver": {"type": "exit roundabout", "location": [20.726352, 42.215773], "modifier": "straight"}}, {"distance": 66, "name": "Ekrem Rexha", "maneuver": {"type": "roundabout", "location": [20.72567, 42.218157], "modifier": "slight right"}}, {"distance": 6, "name": "Ekrem Rexha", "maneuver": {"type": "exit roundabout", "location": [20.725474, 42.218052], "modifier": "straight"}}, {"distance": 56, "name": "ABI Çarshia", "maneuver": {"type": "turn", "location": [20.725537, 42.218023], "modifier": "right"}}, {"distance": 169, "name": "ABI Çarshia", "maneuver": {"type": "turn", "location": [20.725547, 42.217516], "modifier": "right"}}, {"distance": 62, "name": "ABI Çarshia", "maneuver": {"type": "turn", "location": [20.723655, 42.217397], "modifier": "right"}}, {"distance": 204, "name": "ABI Çarshia", "maneuver": {"type": "turn", "location": [20.722909, 42.217419], "modifier": "left"}}, {"distance": 0, "name": "ABI Çarshia", "maneuver": {"type": "arrive", "location": [20.722917, 42.21617], "modifier": "left"}}] as DrivingRoute['legs'][number]['steps'] }],
};

export const DEMO_REPORTS: TrafficReport[] = [
  { id: 'demo-police', category: 'Police', lat: 42.210623, lon: 20.731327, placeName: 'Viliam Vokeri', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-camera', category: 'Speed camera', lat: 42.213318, lon: 20.726578, placeName: 'Ekrem Rexha', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-accident', category: 'Accident', lat: 42.217359, lon: 20.722811, placeName: 'ABI Çarshia', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
];

export function pointAlongRoute(coordinates: [number, number][], distance: number): [number, number] {
  if (!coordinates.length) throw new Error('A route needs at least one coordinate.');
  let remaining = Math.max(0, distance);
  for (let index = 1; index < coordinates.length; index++) {
    const start = coordinates[index - 1];
    const end = coordinates[index];
    if (!start || !end) continue;
    const segmentDistance = distanceMeters(start[1], start[0], end[1], end[0]);
    if (remaining <= segmentDistance) {
      const progress = segmentDistance ? remaining / segmentDistance : 0;
      return [
        start[0] + (end[0] - start[0]) * progress,
        start[1] + (end[1] - start[1]) * progress,
      ];
    }
    remaining -= segmentDistance;
  }
  const last = coordinates[coordinates.length - 1];
  if (!last) throw new Error('A route needs at least one coordinate.');
  return last;
}

export function routeLengthMeters(coordinates: [number, number][]) {
  return routeDistance(coordinates);
}
