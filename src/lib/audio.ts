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
  if (!audioContext || audioContext.state !== 'running') return;
  try {
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0.16, audioContext.currentTime);
    gain.connect(audioContext.destination);
    [880, 660].forEach((frequency, index) => {
      const oscillator = audioContext?.createOscillator();
      if (!oscillator) return;
      const start = audioContext.currentTime + index * 0.2;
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
