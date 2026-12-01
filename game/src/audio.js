// Sunny Patch — tiny synthesized sound effects (WebAudio only, no audio files).
// Everything is guarded: no audio context, no sound, no crash.

let ctx = null;

function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  } catch {
    // silence is fine
  }
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.07); },
  water() { tone(620, 0.1, 'sine', 0.05); tone(480, 0.16, 'sine', 0.05, 0.07); },
  harvest() { tone(660, 0.1, 'triangle', 0.07); tone(880, 0.16, 'triangle', 0.07, 0.08); },
  coin() { tone(990, 0.08, 'sine', 0.05); tone(1320, 0.12, 'sine', 0.05, 0.06); },
  day() { tone(330, 0.12, 'sine', 0.05); tone(440, 0.14, 'sine', 0.05, 0.09); },
};
