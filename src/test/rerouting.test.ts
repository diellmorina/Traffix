import { describe, expect, it } from 'vitest';
import { distanceToRoute, isOffRoute } from '@/lib/speed';

describe('GPS rerouting', () => {
  const road: [number, number][] = [[0, 0], [0.02, 0]];
  it('keeps drivers on a road segment even between distant vertices', () => {
    expect(distanceToRoute(0, 0.01, road)).toBeCloseTo(0);
    expect(isOffRoute(0, 0.01, 10, road)).toBe(false);
  });
  it('detects a different path more than 80 meters away', () => {
    expect(isOffRoute(0.001, 0.01, 10, road)).toBe(true);
    expect(isOffRoute(0.0005, 0.01, 10, road)).toBe(false);
  });
  it('does not reroute on inaccurate GPS or missing route geometry', () => {
    expect(isOffRoute(0.001, 0.01, 100, road)).toBe(false);
    expect(isOffRoute(0.001, 0.01, 10, [])).toBe(false);
  });
});