export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000, toRad = (d: number) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Distance to the route line, not just its sparsely spaced vertices. */
export function distanceToRoute(lat: number, lon: number, coordinates: [number, number][]) {
  const scale = Math.PI / 180 * 6371000;
  const longitudeScale = scale * Math.cos(lat * Math.PI / 180);
  let closest = Infinity;
  for (let i = 1; i < coordinates.length; i++) {
    const a = coordinates[i - 1], b = coordinates[i];
    if (!a || !b) continue;
    const ax = (a[0] - lon) * longitudeScale, ay = (a[1] - lat) * scale;
    const bx = (b[0] - lon) * longitudeScale, by = (b[1] - lat) * scale;
    const dx = bx - ax, dy = by - ay;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length)) : 0;
    closest = Math.min(closest, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return closest;
}

export function isOffRoute(lat: number, lon: number, accuracy: number, coordinates: [number, number][]) {
  return accuracy <= 50 && coordinates.length >= 2 && distanceToRoute(lat, lon, coordinates) > 80;
}
