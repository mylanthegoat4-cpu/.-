// Web Audio API Sound Synthesizer for Aero Wings Game

let audioCtx: AudioContext | null = null;
let engineGainNode: GainNode | null = null;
let engineOscNode: OscillatorNode | null = null;
let isMuted = false;

export const initAudioContext = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

export const setAudioMuted = (muted: boolean) => {
  isMuted = muted;
  if (engineGainNode && audioCtx) {
    engineGainNode.gain.setValueAtTime(muted ? 0 : 0.05, audioCtx.currentTime);
  }
};

export const getAudioMuted = () => isMuted;

// Play brief thrust / wing lift sound
export const playThrustSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  } catch {
    // Ignore errors on automated interaction
  }
};

// Play retro coin pickup
export const playCoinSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
    osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); // E5

    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
  } catch {}
};

// Play score chime when successfully dodging a tower pair
export const playScoreSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
    osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.05); // A5

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  } catch {}
};

// Play powerup collected sound
export const playPowerupSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
  } catch {}
};

// Play laser beam blast
export const playLaserSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch {}
};

// Play heavy crash / explosion sound
export const playCrashSound = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  try {
    // Generate white noise buffer for explosion
    const bufferSize = audioCtx.sampleRate * 0.5; // 0.5 seconds
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = buffer;

    // Filter to make it sound deep and rumbling
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioCtx.currentTime);
    filter.frequency.linearRampToValueAtTime(50, audioCtx.currentTime + 0.5);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    whiteNoise.start();
    whiteNoise.stop(audioCtx.currentTime + 0.5);
  } catch {}
};

// Continuous background Propeller Engine Hum
export const startEngineHum = () => {
  if (isMuted) return;
  initAudioContext();
  if (!audioCtx) return;

  if (engineOscNode) return; // already running

  try {
    engineOscNode = audioCtx.createOscillator();
    engineGainNode = audioCtx.createGain();

    engineOscNode.type = 'sawtooth';
    engineOscNode.frequency.setValueAtTime(65, audioCtx.currentTime); // deep prop hum

    // Lowpass filter for smooth rumble
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, audioCtx.currentTime);

    engineGainNode.gain.setValueAtTime(isMuted ? 0 : 0.05, audioCtx.currentTime);

    engineOscNode.connect(filter);
    filter.connect(engineGainNode);
    engineGainNode.connect(audioCtx.destination);

    engineOscNode.start();
  } catch {}
};

export const updateEnginePitch = (speedFactor: number) => {
  if (!engineOscNode || !audioCtx) return;
  try {
    // Pitch varies slightly with speed/climb
    const newFreq = 65 + speedFactor * 25;
    engineOscNode.frequency.setValueAtTime(newFreq, audioCtx.currentTime);
  } catch {}
};

export const stopEngineHum = () => {
  if (engineOscNode) {
    try {
      engineOscNode.stop();
      engineOscNode.disconnect();
    } catch {}
    engineOscNode = null;
  }
  if (engineGainNode) {
    try {
      engineGainNode.disconnect();
    } catch {}
    engineGainNode = null;
  }
};
