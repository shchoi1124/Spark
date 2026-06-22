let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return null;
    
    if (!sharedCtx) {
      sharedCtx = new AudioCtxClass();
    }
    
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume();
    }
    
    return sharedCtx;
  } catch (err) {
    console.warn("Failed to initialize AudioContext", err);
    return null;
  }
}

// 1. Play clean tactile pop/tap sound for general button clicks
export function playTapSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  try {
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580, start);
    osc.frequency.exponentialRampToValueAtTime(140, start + 0.08);
    
    gainNode.gain.setValueAtTime(0.06, start);
    gainNode.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(start);
    osc.stop(start + 0.08);
  } catch (e) {
    console.error("playTapSound error:", e);
  }
}

// 2. Play beautiful epic card reveal sound when a new mission card is shown
export function playMissionCardSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  try {
    const now = ctx.currentTime;
    
    const playTone = (freq: number, start: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      
      gainNode.gain.setValueAtTime(volume, start);
      gainNode.gain.exponentialRampToValueAtTime(0.001, start + duration);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(start);
      osc.stop(start + duration);
    };

    // Warm bass support
    playTone(196.00, now, 0.45, 'sine', 0.05); // G3
    
    // Quick ascending pentatonic spark sequence (sounds magical!)
    playTone(392.00, now, 0.22, 'triangle', 0.06);       // G4
    playTone(587.33, now + 0.05, 0.22, 'triangle', 0.06); // D5
    playTone(783.99, now + 0.10, 0.26, 'sine', 0.07);    // G5
    playTone(1174.66, now + 0.15, 0.30, 'sine', 0.06);   // D6
    playTone(1567.98, now + 0.20, 0.35, 'sine', 0.04);    // G6
  } catch (e) {
    console.error("playMissionCardSound error:", e);
  }
}

// 3. Play successful level up celebrate sound when human completes a round
export function playCelebrateSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  try {
    const now = ctx.currentTime;
    
    const playTone = (freq: number, start: number, duration: number, type: OscillatorType = 'sine', volume = 0.12) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      
      gainNode.gain.setValueAtTime(volume, start);
      gainNode.gain.exponentialRampToValueAtTime(0.001, start + duration);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(start);
      osc.stop(start + duration);
    };

    // Low body chime for fullness
    playTone(261.63, now, 0.35, 'sine', 0.1); // C4

    // High energy ascending major arpeggio
    playTone(523.25, now, 0.18, 'triangle', 0.12);        // C5
    playTone(659.25, now + 0.06, 0.18, 'triangle', 0.12); // E5
    playTone(783.99, now + 0.12, 0.18, 'triangle', 0.12); // G5
    playTone(1046.50, now + 0.18, 0.35, 'sine', 0.15);    // C6
    
    // Sparkly finishing highlights
    playTone(1318.51, now + 0.24, 0.25, 'sine', 0.08);    // E6
    playTone(1567.98, now + 0.30, 0.3, 'sine', 0.05);     // G6
  } catch (e) {
    console.error("playCelebrateSound error:", e);
  }
}
