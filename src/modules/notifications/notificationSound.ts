let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

/** Must run from a click so the browser allows later sounds. */
export function unlockNotificationSound(): void {
  const audio = context();
  if (audio && audio.state === "suspended") void audio.resume();
}

/** One short tone. Never loops. */
export function playNotificationSound(level: "normal" | "high" | "critical"): void {
  const audio = context();
  if (!audio || audio.state !== "running") return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime;
  const freq = level === "critical" ? 880 : level === "high" ? 660 : 520;
  const duration = level === "critical" ? 0.28 : 0.12;
  osc.type = level === "critical" ? "square" : "sine";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level === "critical" ? 0.08 : 0.04, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration);
}
