let audioCtx = null;

function getAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, durationMs, gainPeak = 0.12, type = 'sine', delaySec = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function feedbackTap(soundEnabled = true) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(25);
    } catch {}
  }
  if (soundEnabled) {
    playTone(540, 85, 0.1, 'triangle', 0);
  }
}

export function feedbackUndo(soundEnabled = true) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(15);
    } catch {}
  }
  if (soundEnabled) {
    playTone(340, 90, 0.08, 'sine', 0);
  }
}

export function feedbackComplete(soundEnabled = true) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate([40, 60, 40, 60, 90]);
    } catch {}
  }
  if (soundEnabled) {
    // Warm pleasant completion triad
    playTone(523.25, 160, 0.12, 'sine', 0);
    playTone(659.25, 160, 0.12, 'sine', 0.12);
    playTone(783.99, 320, 0.14, 'sine', 0.24);
  }
}
