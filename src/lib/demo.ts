import type { DrivingRoute, Place } from './navigation';
import type { TrafficReport } from './reports';
import { distanceMeters } from './speed';

export const DEMO_START: Place = {
  name: 'Columbus Circle',
  detail: 'Central Park South, Manhattan, New York',
  lat: 40.768416,
  lon: -73.9819,
};

export const DEMO_DESTINATION: Place = {
  name: 'East 90th Street',
  detail: 'Manhattan, New York',
  lat: 40.783013,
  lon: -73.95599,
};

const demoCoordinates: [number, number][] = [
  [-73.9819, 40.768416],
  [-73.982226, 40.768329],
  [-73.982378, 40.768138],
  [-73.982343, 40.767893],
  [-73.982145, 40.767728],
  [-73.981882, 40.767675],
  [-73.981325, 40.767764],
  [-73.980785, 40.767599],
  [-73.973825, 40.764665],
  [-73.973499, 40.764475],
  [-73.971422, 40.763587],
  [-73.956948, 40.783413],
  [-73.95599, 40.783013],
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
      { distance: 1137, name: 'Columbus Circle', maneuver: { type: 'depart', modifier: 'left', location: coordinateAt(0) } },
      { distance: 2518, name: 'Madison Avenue', maneuver: { type: 'turn', modifier: 'left', location: coordinateAt(10) } },
      { distance: 92, name: 'East 90th Street', maneuver: { type: 'turn', modifier: 'right', location: coordinateAt(11) } },
      { distance: 0, name: 'East 90th Street', maneuver: { type: 'arrive', location: coordinateAt(12) } },
    ],
  }],
};

export const DEMO_REPORTS: TrafficReport[] = [
  { id: 'demo-police', category: 'Police', lat: 40.764475, lon: -73.973499, placeName: 'East 59th Street', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-camera', category: 'Speed camera', lat: 40.7735, lon: -73.9642, placeName: 'Madison Avenue', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
  { id: 'demo-accident', category: 'Accident', lat: 40.7824, lon: -73.9577, placeName: 'East 90th Street', userId: 'demo', createdAt: 0, expiresAt: Number.MAX_SAFE_INTEGER },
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
