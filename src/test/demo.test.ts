import { describe, expect, it } from 'vitest';
import { DEMO_DESTINATION, DEMO_REPORTS, DEMO_ROUTE, DEMO_START, pointAlongRoute, routeLengthMeters } from '@/lib/demo';
import { distanceMeters } from '@/lib/speed';

describe('presentation drive demo', () => {
  it('uses a route with turn instructions and sample hazards', () => {
    expect(DEMO_ROUTE.legs[0]?.steps.some(step => step.maneuver.type === 'turn')).toBe(true);
    expect(DEMO_REPORTS.map(report => report.category)).toEqual(['Police', 'Speed camera', 'Accident']);
  });

  it('keeps route endpoints and turn instructions on the road geometry', () => {
    const coordinates = DEMO_ROUTE.geometry.coordinates;
    expect(coordinates[0]).toEqual([DEMO_START.lon, DEMO_START.lat]);
    expect(coordinates[coordinates.length - 1]).toEqual([DEMO_DESTINATION.lon, DEMO_DESTINATION.lat]);
    for (const step of DEMO_ROUTE.legs[0]?.steps.filter(step => step.maneuver.type === 'turn') || []) {
      expect(coordinates).toContainEqual(step.maneuver.location);
    }
  });

  it('interpolates a moving position and clamps to the destination', () => {
    const coordinates = DEMO_ROUTE.geometry.coordinates;
    const halfway = pointAlongRoute(coordinates, routeLengthMeters(coordinates) / 2);
    expect(distanceMeters(halfway[1], halfway[0], DEMO_DESTINATION.lat, DEMO_DESTINATION.lon)).toBeGreaterThan(0);
    expect(distanceMeters(halfway[1], halfway[0], coordinates[0]![1], coordinates[0]![0])).toBeGreaterThan(0);
    expect(pointAlongRoute(coordinates, Infinity)).toEqual(coordinates[coordinates.length - 1]);
  });
});
