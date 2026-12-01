import type { DrivingRoute, Place } from './navigation';
import type { TrafficReport } from './reports';
import { distanceMeters } from './speed';

export const DEMO_START: Place = {
  name: 'Central Park South',
  detail: 'Manhattan, New York',
  lat: 40.7681,
  lon: -73.9819,
};

export const DEMO_DESTINATION: Place = {
  name: 'Central Park Reservoir',
  detail: 'Manhattan, New York',
  lat: 40.783,
  lon: -73.956,
};

const demoCoordinates: [number, number][] = [
  [-73.9819, 40.7681],
  [-73.9808, 40.772],
  [-73.9792, 40.776],
  [-73.9772, 40.7805],
  [-73.9748, 40.785],
  [-73.9725, 40.789],
  [-73.9705, 40.791],
  [-73.967, 40.7912],
  [-73.9635, 40.791],
  [-73.96, 40.7907],
  [-73.958, 40.789],
  [-73.9568, 40.786],
  [-73.956, 40.783],
];

const coordinateAt = (index: number): [number, number] => {
  const coordinate = demoCoordinates[index];
  if (!coordinate) throw new Error('The demo route is incomplete.');
  return coordinate;
};

const routeDistance = (coordinates: [number, number][]) =>
  coordinates.slice(1).reduce((total, point, index) => {
    const previous = coordinates[index];
    return previous ? total + distanceMeters(previous[1], previous[0], point[1], point[0]) : total;
  }, 0);

export const DEMO_ROUTE: DrivingRoute = {
  distance: routeDistance(demoCoordinates),
  duration: routeDistance(demoCoordinates) / (50 / 3.6),
  geometry: { coordinates: demoCoordinates },
  legs: [{
    steps: [
      { distance: 0, name: 'Central Park South', maneuver: { type: 'depart', modifier: 'north', location: coordinateAt(0) } },
      { distance: 2500, name: '86th Street', maneuver: { type: 'turn', modifier: 'right', location: coordinateAt(6) } },
      { distance: 900, name: 'Fifth Avenue', maneuver: { type: 'turn', modifier: 'right', location: coordinateAt(9) } },
      { distance: 900, name: 'Central Park Reservoir', maneuver: { type: 'arrive', location: coordinateAt(12) } },
    ],
  }],
};

export const DEMO_REPORTS: TrafficReport[] = [
  { id: 'demo-police', category: 'Police', lat: 40.7907, lon: -73.971, placeName: 'West Drive', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-camera', category: 'Speed camera', lat: 40.7907, lon: -73.9585, placeName: 'East 86th Street', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-accident', category: 'Accident', lat: 40.785, lon: -73.9565, placeName: 'Reservoir approach', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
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
