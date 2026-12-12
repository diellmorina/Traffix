// Call only from an effect or event handler; browser globals stay out of SSR.
export function refreshLocationEveryFiveSeconds(
  geolocation: Geolocation,
  onPosition: PositionCallback,
  onError: PositionErrorCallback,
) {
  let active = true;
  let pending = false;
  const timer = setInterval(() => {
    if (pending) return;
    pending = true;
    geolocation.getCurrentPosition(position => {
      pending = false;
      if (active) onPosition(position);
    }, error => {
      pending = false;
      if (active) onError(error);
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 });
  }, 5000);
  return () => { active = false; clearInterval(timer); };
}