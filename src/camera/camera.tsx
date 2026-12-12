import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { render } from 'preact';
import '../shared/fonts.css';
import '../shared/theme.css';
import './camera.css';
import { Icon, SECT_ICON } from '../shared/icons';
import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS, SECT_META } from '../shared/defaults';
import { createCathedralReverb, playDivineSuccess } from '../shared/soundSynth';
import { adjustFaith, patchSettings, patchState, subscribeStore, triggerBanner } from '../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../shared/types';

const isBubbleMode = new URLSearchParams(window.location.search).get('mode') === 'bubble';

function CameraMirrorApp() {
  const [state, setState] = useState<FaithState>(DEFAULT_FAITH_STATE);
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [camError, setCamError] = useState<string>('');
  const [modelReady, setModelReady] = useState(false);
  const [visionFailed, setVisionFailed] = useState(false);
  const [isPraying, setIsPraying] = useState(false);
  const [redHoldPct, setRedHoldPct] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // Karaoke Cathedral Reverb Mic State
  const [micActive, setMicActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [verseIdx, setVerseIdx] = useState(0);
  const [verseProgress, setVerseProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef<FaithState>(DEFAULT_FAITH_STATE);
  const settingsRef = useRef<SettingsConfig>(DEFAULT_SETTINGS);
  const prayingRef = useRef(false);
  const redHoldMsRef = useRef(0);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeStore((snap) => {
      stateRef.current = snap.state;
      settingsRef.current = snap.settings;
      setState(snap.state);
      setSettings(snap.settings);
    });
  }, []);

  // อัปเดตตัวนับคูลดาวน์น้ำแดงแฟนต้า
  useEffect(() => {
    const t = window.setInterval(() => {
      const cdMs = settingsRef.current.economy.redOfferingCooldownSec * 1000;
      const elapsed = Date.now() - stateRef.current.lastRedOfferingAt;
      const remain = Math.max(0, Math.ceil((cdMs - elapsed) / 1000));
      setCooldownLeft(remain);
    }, 500);
    return () => window.clearInterval(t);
  }, []);

  // 1. เปิดกล้อง + โหลด MediaPipe HandLandmarker แบบ Offline 100% จากไฟล์ใน Extension
  useEffect(() => {
    if (!settings.hardware.enableCamera) return;

    let cancelled = false;
    let camStream: MediaStream | null = null;
    let landmarker: HandLandmarker | null = null;
    let detectRaf = 0;

    const initCameraAndVision = async () => {
      try {
        camStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 320, facingMode: 'user' },
          audio: false
        });
        if (cancelled) {
          camStream.getTracks().forEach((t) => t.stop());
          return;
        }
        setCamError('');
        if (videoRef.current) {
          videoRef.current.srcObject = camStream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        setCamError(err instanceof Error ? err.name || err.message : 'CameraBlocked');
        return;
      }

      // โหลด WASM และโมเดล hand_landmarker.task จากในตัว Extension (ไม่ต่อ CDN ภายนอก!)
      try {
        const wasmRoot = chrome.runtime.getURL('mediapipe/wasm');
        const modelUrl = chrome.runtime.getURL('mediapipe/hand_landmarker.task');
        const vision = await FilesetResolver.forVisionTasks(wasmRoot);
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl
          },
          numHands: 2,
          runningMode: 'VIDEO'
        });
        if (!cancelled) {
          setModelReady(true);
        }
      } catch (err) {
        console.warn('[TermBoon Camera] โหลด MediaPipe ไม่สำเร็จ จะใช้เฉพาะสแกนของเซ่นสีแดง:', err);
        if (!cancelled) setVisionFailed(true);
      }

      let lastVideoTime = -1;
      const loop = () => {
        if (cancelled) return;
        const video = videoRef.current;
        const canvas = overlayCanvasRef.current;
        if (video && video.readyState >= 2 && canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            canvas.width = 220;
            canvas.height = 220;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            let detectedPray = false;
            if (landmarker) {
              const res = landmarker.detectForVideo(video, performance.now());
              const landmarks = res.landmarks || [];

              if (landmarks.length >= 2) {
                const wristDist = Math.hypot(
                  landmarks[0][0].x - landmarks[1][0].x,
                  landmarks[0][0].y - landmarks[1][0].y
                );
                const palmDist = Math.hypot(
                  landmarks[0][9].x - landmarks[1][9].x,
                  landmarks[0][9].y - landmarks[1][9].y
                );
                detectedPray = wristDist < 0.25 || palmDist < 0.21;
              }

              // วาดจุดมือและวงแสงสีทองรอบมือเมื่อพนมมือ
              for (const hand of landmarks) {
                for (const pt of hand) {
                  // กลับด้านซ้าย-ขวาให้ตรงกับกระจกเงา scaleX(-1)
                  const x = (1 - pt.x) * canvas.width;
                  const y = pt.y * canvas.height;
                  ctx.fillStyle = detectedPray ? '#f7d46a' : 'rgba(251, 247, 238, 0.85)';
                  ctx.beginPath();
                  ctx.arc(x, y, detectedPray ? 3.5 : 2.2, 0, Math.PI * 2);
                  ctx.fill();
                }
              }

              if (detectedPray && landmarks[0]?.[9]) {
                const cx = (1 - (landmarks[0][9].x + landmarks[1][9].x) / 2) * canvas.width;
                const cy = ((landmarks[0][9].y + landmarks[1][9].y) / 2) * canvas.height;
                const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 64);
                grad.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
                grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(cx, cy, 64, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            if (prayingRef.current !== detectedPray) {
              prayingRef.current = detectedPray;
              setIsPraying(detectedPray);
              if (!detectedPray) {
                patchState({ isPrayingNow: false });
              }
            }
          }
        }
        detectRaf = window.requestAnimationFrame(loop);
      };

      detectRaf = window.requestAnimationFrame(loop);
    };

    initCameraAndVision();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(detectRaf);
      landmarker?.close();
      camStream?.getTracks().forEach((t) => t.stop());
    };
  }, [settings.hardware.enableCamera]);

  // 2. ลูปบวกแต้มบุญตอนพนมมือ (+4/วินาที) + สแกนขวดน้ำแดงแฟนต้าสีแดงสด (+100 บุญ)
  useEffect(() => {
    if (!settings.hardware.enableCamera) return;

    const sampleCanvas = sampleCanvasRef.current || document.createElement('canvas');
    sampleCanvas.width = 80;
    sampleCanvas.height = 80;
    sampleCanvasRef.current = sampleCanvas;
    const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    const interval = window.setInterval(async () => {
      const curSettings = settingsRef.current;
      const curState = stateRef.current;

      // 2.1 บวกบุญท่าพนมมือ
      if (prayingRef.current) {
        const delta = curSettings.economy.cameraPrayPerSecond / 5; // ทุก 200ms
        await adjustFaith(delta, {
          lastPrayHeartbeat: Date.now(),
          isPrayingNow: true
        });
      }

      // 2.2 สแกนพิกเซลสีแดงสดกลางภาพ (ขวดน้ำแดงแฟนต้า / ของเซ่นสีแดง)
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !sCtx) return;

      const cooldownMs = curSettings.economy.redOfferingCooldownSec * 1000;
      if (Date.now() - curState.lastRedOfferingAt < cooldownMs) {
        if (redHoldMsRef.current !== 0) {
          redHoldMsRef.current = 0;
          setRedHoldPct(0);
        }
        return;
      }

      sCtx.drawImage(video, 0, 0, 80, 80);
      const imgData = sCtx.getImageData(16, 16, 48, 48).data;
      let redPixels = 0;
      let sampled = 0;
      for (let i = 0; i < imgData.length; i += 16) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        if (r > 165 && r > g * 1.65 && r > b * 1.65) {
          redPixels++;
        }
        sampled++;
      }

      const isHoldingRedOffering = sampled > 0 && redPixels / sampled > 0.065;
      if (isHoldingRedOffering) {
        redHoldMsRef.current = Math.min(1500, redHoldMsRef.current + 200);
        setRedHoldPct(Math.round((redHoldMsRef.current / 1500) * 100));

        if (redHoldMsRef.current >= 1500) {
          redHoldMsRef.current = 0;
          setRedHoldPct(0);
          playDivineSuccess(curSettings.hardware.soundEnabled);
          const reward = curSettings.economy.redOfferingReward;
          await adjustFaith(reward, { lastRedOfferingAt: Date.now() });
          if (curState.sect) {
            await triggerBanner(
              `องค์ลง ถวายของเซ่นสีแดงสำเร็จ รับโบนัส +${reward} ${SECT_META[curState.sect].unit}`,
              'onSend',
              curState.sect
            );
          }
        }
      } else if (redHoldMsRef.current > 0) {
        redHoldMsRef.current = Math.max(0, redHoldMsRef.current - 250);
        setRedHoldPct(Math.round((redHoldMsRef.current / 1500) * 100));
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [settings.hardware.enableCamera]);

  // 3. ไมค์สวดมนต์คาราโอเกะพร้อม Cathedral Reverb (ConvolverNode) ออกลำโพงสด!
  const stopKaraokeMic = () => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    micAudioCtxRef.current?.close().catch(() => {});
    micAudioCtxRef.current = null;
    setMicActive(false);
    setMicVolume(0);
  };

  useEffect(() => {
    return () => stopKaraokeMic();
  }, []);

  const toggleKaraokeMic = async () => {
    if (micActive) {
      stopKaraokeMic();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true
        },
        video: false
      });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      // ต่อเสียงก้องวิหาร Cathedral Reverb ออกลำโพงเมื่อเปิดมอนิเตอร์
      if (settingsRef.current.hardware.micReverbMonitor) {
        const reverb = createCathedralReverb(ctx, 2.6, 2.4);
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.65;
        const dryGain = ctx.createGain();
        dryGain.gain.value = 0.25;
        source.connect(dryGain).connect(ctx.destination);
        source.connect(reverb).connect(wetGain).connect(ctx.destination);
      }

      micStreamRef.current = stream;
      micAudioCtxRef.current = ctx;
      setMicActive(true);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      let localVerse = 0;
      let localProg = 0;
      setVerseIdx(0);
      setVerseProgress(0);

      const tickMic = () => {
        analyser.getByteFrequencyData(freqData);
        const avg = freqData.reduce((a, b) => a + b, 0) / freqData.length;
        const vol = Math.min(100, Math.round((avg / 75) * 100));
        setMicVolume(vol);

        if (vol > 20) {
          localProg += 1.35;
          if (localProg >= 100) {
            const sect: SectType = stateRef.current.sect || 'buddhism';
            const verses = settingsRef.current.karaokeChants[sect] || ['สาธุ!'];
            if (localVerse + 1 < verses.length) {
              localVerse += 1;
              localProg = 0;
              setVerseIdx(localVerse);
              setVerseProgress(0);
            } else {
              // สวดครบทุกวรรค! รับ +80 บุญ!
              localVerse = 0;
              localProg = 0;
              setVerseIdx(0);
              setVerseProgress(0);
              const reward = settingsRef.current.economy.micChantReward;
              playDivineSuccess(settingsRef.current.hardware.soundEnabled);
              adjustFaith(reward);
              if (stateRef.current.sect) {
                triggerBanner(
                  `เสียงสวดก้องถึงสวรรค์ รับโบนัส +${reward} ${SECT_META[stateRef.current.sect].unit}`,
                  'onSend',
                  stateRef.current.sect
                );
              }
            }
          } else {
            setVerseProgress(Math.round(localProg));
          }
        }
        micRafRef.current = window.requestAnimationFrame(tickMic);
      };

      micRafRef.current = window.requestAnimationFrame(tickMic);
    } catch {
      setCamError('MicBlocked');
    }
  };

  const handleFallbackToSidePanel = async () => {
    await patchSettings({
      hardware: {
        ...settingsRef.current.hardware,
        useSidePanelForCamera: true
      }
    });
    await chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SIDE_PANEL' });
  };

  const sect: SectType = state.sect || 'buddhism';
  const meta = SECT_META[sect];
  const chants = settings.karaokeChants[sect] || ['สาธุ สาธุ สาธุ!'];

  const eco = settings.economy;
  const camStatus = camError
    ? 'ยังไม่ได้อนุญาตกล้อง'
    : isPraying
      ? `พนมมือ +${eco.cameraPrayPerSecond}/วิ`
      : visionFailed
        ? 'ชูขวดน้ำแดงได้'
        : modelReady
          ? 'พนมมือ หรือชูน้ำแดง'
          : 'กำลังเปิดกล้อง';

  // --- โหมดกระจกกลมลอยมุมจอ ---
  if (isBubbleMode) {
    if (camError) {
      return (
        <div class="cm-bubble cm-bubble--err">
          <Icon name="camera" size={22} />
          <b>ต้องอนุญาตกล้องก่อน</b>
          <button
            type="button"
            class="tb-btn tb-btn--red tb-btn--sm"
            onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SETUP' })}
          >
            อนุญาต
          </button>
          <button type="button" class="cm-link" onClick={handleFallbackToSidePanel}>
            เปิดในแถบข้าง
          </button>
        </div>
      );
    }
    return (
      <div class={`cm-bubble ${isPraying ? 'is-praying' : ''}`}>
        <video ref={videoRef} muted playsInline class="cm-video" />
        <canvas ref={overlayCanvasRef} class="cm-canvas" />
        {redHoldPct > 0 && <div class="cm-red">น้ำแดง {redHoldPct}%</div>}
        <div class="cm-status">
          <span>{camStatus}</span>
          {settings.hardware.enableMic && (
            <button
              type="button"
              class={`cm-mic ${micActive ? 'is-on' : ''}`}
              onClick={toggleKaraokeMic}
              title={micActive ? 'ปิดไมค์' : 'เปิดไมค์สวดมนต์'}
            >
              <Icon name="mic" size={12} stroke={2.4} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- โหมดเต็มใน Chrome Side Panel ---
  return (
    <div class={`cm-panel tb-sect-${sect}`}>
      <header class="tb-casing cm-head">
        <div class="tb-brand">
          <span class="tb-brand-mark">
            <Icon name={SECT_ICON[sect]} size={17} />
          </span>
          <div>
            <div>กระจกกล้อง และไมค์วิหาร</div>
            <div class="tb-brand-sub">{meta.templeName}</div>
          </div>
        </div>
        <div class="tb-lcd cm-lcd">
          <span class="tb-seg" data-ghost="8888">
            <span>{Math.min(9999, Math.max(0, Math.ceil(state.faith)))}</span>
          </span>
        </div>
      </header>

      <section class="tb-panel cm-card">
        <div class={`cm-mirror ${isPraying ? 'is-praying' : ''}`}>
          <video ref={videoRef} muted playsInline class="cm-video" />
          <canvas ref={overlayCanvasRef} class="cm-canvas" />
        </div>
        <p class="cm-lead">
          {camError
            ? 'ยังไม่ได้อนุญาตกล้อง กดปุ่มด้านล่างเพื่อเปิดหน้าขออนุญาต'
            : isPraying
              ? `ตรวจพบท่าพนมมือ กำลังเติม +${eco.cameraPrayPerSecond} ${meta.unit}/วินาที`
              : visionFailed
                ? `โหลดตัวจับมือไม่สำเร็จ ยังชูขวดน้ำแดงค้าง 1.5 วินาทีได้ (+${eco.redOfferingReward})`
                : `พนมมือหน้ากล้อง (+${eco.cameraPrayPerSecond}/วิ) หรือชูขวดน้ำแดงค้าง 1.5 วินาที (+${eco.redOfferingReward})`}
        </p>
        {redHoldPct > 0 && (
          <div class="tb-meter is-low">
            <i style={{ width: `${redHoldPct}%` }} />
          </div>
        )}
        {cooldownLeft > 0 && <p class="cm-small">ชูน้ำแดงรอบถัดไปได้ในอีก {cooldownLeft} วินาที</p>}
        {camError && (
          <button
            type="button"
            class="tb-btn tb-btn--red"
            onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SETUP' })}
          >
            <Icon name="unlock" size={16} /> เปิดหน้าขออนุญาตกล้องและไมค์
          </button>
        )}
      </section>

      <section class="tb-panel cm-card">
        <div class="cm-card-head">
          <Icon name="mic" size={18} />
          <b>สวดคาราโอเกะ</b>
          <span class="tb-chip tb-chip--accent">
            +{eco.micChantReward} {meta.unit}
          </span>
        </div>
        <div class="cm-verse tb-inset">
          <div class="tb-label">
            วรรคที่ {verseIdx + 1} จาก {chants.length}
          </div>
          <div class="cm-verse-text">{chants[verseIdx]}</div>
          <div class="tb-meter">
            <i style={{ width: `${verseProgress}%` }} />
          </div>
        </div>
        <div class="cm-row">
          <span>เสียงก้องวิหารออกลำโพง</span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.hardware.micReverbMonitor}
            aria-label="เสียงก้องวิหาร"
            class="tb-toggle"
            onClick={() => {
              patchSettings({
                hardware: { ...settings.hardware, micReverbMonitor: !settings.hardware.micReverbMonitor }
              });
              if (micActive) stopKaraokeMic();
            }}
          />
        </div>
        <button
          type="button"
          class={`tb-btn tb-btn--block ${micActive ? 'tb-btn--red' : 'tb-btn--ink'}`}
          onClick={toggleKaraokeMic}
        >
          <Icon name="mic" size={16} />
          {micActive ? `หยุดไมค์ (ดัง ${micVolume}%)` : 'เริ่มสวดออกไมค์'}
        </button>
      </section>

      <button
        type="button"
        class="tb-btn tb-btn--ghost tb-btn--sm cm-back"
        onClick={() => patchSettings({ hardware: { ...settings.hardware, useSidePanelForCamera: false } })}
      >
        <Icon name="reset" size={14} /> กลับไปใช้กระจกกลมบนหน้าแชท
      </button>
    </div>
  );
}

const root = document.getElementById('app');
if (root) {
  render(<CameraMirrorApp />, root);
}
