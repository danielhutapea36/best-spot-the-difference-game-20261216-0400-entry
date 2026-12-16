// Synthesised sounds, no audio files: a warm chime for a find, a low buzz for
// a miss, a soft ping for a hint, and a little arpeggio when a scene clears.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, at, dur, type, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    found() { tone(660, 0, 0.18, 'sine', 0.22); tone(990, 0.07, 0.25, 'sine', 0.18); },
    miss() { tone(160, 0, 0.22, 'sawtooth', 0.1); },
    hint() { tone(520, 0, 0.15, 'triangle', 0.16); tone(780, 0.1, 0.18, 'triangle', 0.12); },
    clear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.28, 'sine', 0.2));
    },
    timeup() { tone(392, 0, 0.3, 'triangle', 0.16); tone(311, 0.25, 0.4, 'triangle', 0.16); },
  };
}
