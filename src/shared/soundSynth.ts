import { SectType } from './types';

let sharedCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext | null {
  try {
    if (!sharedCtx || sharedCtx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * 1. เสียงเคาะปลาไม้บักฮื้อ "ป๊อก!" (ตาม Technical Playbook)
 */
export function playWoodenFish(ctx: AudioContext | null = getAudioContext()): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.065);
  g.gain.setValueAtTime(0.38, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  osc.connect(g).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/**
 * 2. เสียงสั่นระฆังทองวิหาร (คริสต์)
 */
export function playChurchBell(ctx: AudioContext | null = getAudioContext()): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const freqs = [880, 1318.5, 1760];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.18 / (idx + 1), now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  });
}

/**
 * 3. เสียงชาร์จไฟซิลิคอน / ขัดเงาแจ็กเก็ตหนัง RTX (ลัทธิพระบิดา AGI)
 */
export function playGpuPulse(ctx: AudioContext | null = getAudioContext()): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1900, now);

  osc.connect(filter).connect(g).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playSectKnock(sect: SectType | null, enabled = true): void {
  if (!enabled) return;
  if (sect === 'christianity') {
    playChurchBell();
  } else if (sect === 'agi_cult') {
    playGpuPulse();
  } else {
    playWoodenFish();
  }
}

/**
 * 4. เสียงหยอดเหรียญตู้เติมบุญ "ติ๊ด-ติ๊ง!"
 */
export function playKioskCoin(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [987.77, 1318.51].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.075);
    g.gain.setValueAtTime(0.24, now + i * 0.075);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.22);
    osc.connect(g).connect(ctx.destination);
    osc.start(now + i * 0.075);
    osc.stop(now + i * 0.075 + 0.24);
  });
}

/**
 * 5. เสียงฟ้าผ่า / ออร์แกนเพี้ยน / การ์ดจอแครช เมื่อพิมพ์คำบาปหรือกด Ctrl+V โกงบทสวด!
 */
export function playSinPunishmentSound(sect: SectType | null, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (sect === 'christianity') {
    // เสียงออร์แกนโบสถ์เพี้ยนดังสนั่น
    [146.83, 155.56, 207.65, 293.66, 311.13].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    });
    return;
  }

  if (sect === 'agi_cult') {
    // เสียง GPU Driver Crash Buzz
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.setValueAtTime(65, now + 0.14);
    osc.frequency.setValueAtTime(190, now + 0.28);
    osc.frequency.setValueAtTime(55, now + 0.42);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  // เสียงฟ้าผ่าเปรี้ยง (ใช้ทั้งพุทธสายมู และเสริมความสะใจ)
  const bufferSize = Math.floor(ctx.sampleRate * 0.85);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.45);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(95, now + 0.8);
  filter.Q.value = 0.8;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.55, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.84);

  noise.connect(filter).connect(g).connect(ctx.destination);
  noise.start(now);
}

/**
 * 6. เสียงองค์ลง / เติมบุญใหญ่สำเร็จ (+40 / +80 / +100 / ผ่านด่าน)
 */
export function playDivineSuccess(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t = now + i * 0.08;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.48);
  });
}

/**
 * 7. เสียงไฟดับ / บุญหมดกลางอากาศตอนสั่งกด Stop AI!
 */
export function playFaithDepletedAlarm(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(85, now + 0.55);
  g.gain.setValueAtTime(0.3, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  osc.connect(g).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.6);
}

/**
 * 8. สร้าง Cathedral Reverb Impulse สำหรับไมค์สวดมนต์เสียงก้องออกลำโพง (ตาม Technical Playbook)
 */
export function createCathedralReverb(
  ctx: AudioContext,
  duration = 2.6,
  decay = 2.4
): ConvolverNode {
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}
