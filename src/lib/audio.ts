let audioContext: AudioContext | null = null;

export function enableHazardAudio() {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  try {
    audioContext ??= new window.AudioContext();
    if (audioContext.state === 'suspended') void audioContext.resume().catch(() => undefined);
  } catch {
    audioContext = null;
  }
}

export function playHazardChime() {
  const context = audioContext;
  if (!context || context.state !== 'running') return;
  try {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.16, context.currentTime);
    gain.connect(context.destination);
    [880, 660].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const start = context.currentTime + index * 0.2;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.connect(gain);
      oscillator.start(start);
      oscillator.stop(start + 0.16);
    });
  } catch {
    // Audio is optional; muted or unsupported output must not interrupt navigation.
  }
}
