import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { render } from 'preact';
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
                  ctx.fillStyle = detectedPray ? '#fde047' : 'rgba(56, 189, 248, 0.75)';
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
              `🥤 องค์ลง! ถวายของเซ่นสีแดงสดสำเร็จ รับโบนัสมหาศาล +${reward} ${SECT_META[curState.sect].unit}!`,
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
                  `🎙️ เสียงสวดก้องกังวานถึงสวรรค์! รับโบนัส +${reward} ${SECT_META[stateRef.current.sect].unit}!`,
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

  // --- โหมดกระจกกลมลอยมุมจอ (Bubble Iframe 158x158) ---
  if (isBubbleMode) {
    if (camError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px',
            textAlign: 'center',
            background: '#0f172a',
            gap: '6px'
          }}
        >
          <div style={{ fontSize: '10.5px', color: '#fde047', fontWeight: 700 }}>
            ต้องกดอนุญาตกล้องก่อน
          </div>
          <button
            type="button"
            onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SETUP' })}
            style={{
              padding: '4px 8px',
              borderRadius: '99px',
              border: '1px solid #fde047',
              background: '#ea580c',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            🔓 อนุญาต 1 ครั้ง
          </button>
          <button
            type="button"
            onClick={handleFallbackToSidePanel}
            style={{
              padding: '3px 8px',
              borderRadius: '99px',
              border: '1px solid #64748b',
              background: '#1e293b',
              color: '#cbd5e1',
              fontSize: '9.5px',
              cursor: 'pointer'
            }}
          >
            เปิดใน Side Panel
          </button>
        </div>
      );
    }

    return (
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        <video
          ref={videoRef}
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)'
          }}
        />
        <canvas
          ref={overlayCanvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none'
          }}
        />

        {redHoldPct > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(220, 38, 38, 0.92)',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 900,
              padding: '2px 7px',
              borderRadius: '99px',
              whiteSpace: 'nowrap'
            }}
          >
            🥤 น้ำแดง {redHoldPct}%
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: isPraying ? 'rgba(202, 138, 4, 0.92)' : 'rgba(15, 23, 42, 0.84)',
            padding: '3px 8px',
            borderRadius: '99px',
            fontSize: '10px',
            fontWeight: 800,
            whiteSpace: 'nowrap',
            border: '1px solid rgba(255,255,255,0.2)'
          }}
        >
          <span>
            {isPraying
              ? `🙏 +${settings.economy.cameraPrayPerSecond}/วิ`
              : modelReady
              ? '🙏 พนมมือ / 🥤 น้ำแดง'
              : '📷 กำลังตั้งจิต...'}
          </span>
          {settings.hardware.enableMic && (
            <button
              type="button"
              onClick={toggleKaraokeMic}
              title="เปิด/ปิดไมค์สวดมนต์เสียงก้องวิหาร"
              style={{
                background: micActive ? '#dc2626' : '#334155',
                border: 'none',
                color: '#fff',
                borderRadius: '99px',
                padding: '1px 5px',
                fontSize: '10px',
                cursor: 'pointer'
              }}
            >
              🎙️
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- โหมดเต็มใน Chrome Side Panel ---
  return (
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div
        style={{
          background: meta.bgGradient,
          padding: '12px',
          borderRadius: '14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: '15px' }}>📷 กระจกส่องศรัทธา & ไมค์วิหาร</div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            {meta.emoji} {meta.templeName}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '20px', fontWeight: 900, color: '#fde047' }}>
            {Math.max(0, Math.ceil(state.faith))}
          </div>
          <div style={{ fontSize: '10px' }}>{meta.unit}</div>
        </div>
      </div>

      {/* กล้องพนมมือ & สแกนน้ำแดง */}
      <div
        style={{
          background: '#0f172a',
          border: isPraying ? '2px solid #fde047' : '1px solid #334155',
          borderRadius: '16px',
          padding: '12px',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '210px',
            height: '210px',
            margin: '0 auto',
            borderRadius: '999px',
            overflow: 'hidden',
            border: `3px solid ${isPraying ? '#fde047' : meta.accentColor}`,
            background: '#020617'
          }}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
          />
          <canvas
            ref={overlayCanvasRef}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />
        </div>

        <div style={{ marginTop: '10px', fontSize: '12.5px', fontWeight: 700, color: isPraying ? '#fde047' : '#cbd5e1' }}>
          {camError
            ? '⚠️ ยังไม่ได้อนุญาตสิทธิ์กล้อง กรุณากดปุ่มตั้งค่าสิทธิ์ด้านล่าง'
            : isPraying
            ? `🙏 ตรวจพบท่าพนมมือ! กำลังเติม +${settings.economy.cameraPrayPerSecond} ${meta.unit}/วินาที`
            : '🙏 พนมมือ 2 ข้างหน้ากล้อง (+4/วิ) หรือชูขวดน้ำแดงแฟนต้าค้าง 1.5 วิ (+100)'}
        </div>

        {redHoldPct > 0 && (
          <div style={{ marginTop: '6px', color: '#f87171', fontSize: '12px', fontWeight: 800 }}>
            🥤 กำลังสแกนของเซ่นสีแดงสด... {redHoldPct}%
          </div>
        )}
        {cooldownLeft > 0 && (
          <div style={{ marginTop: '4px', color: '#94a3b8', fontSize: '11px' }}>
            คูลดาวน์ถวายน้ำแดงรอบถัดไป: {cooldownLeft} วินาที
          </div>
        )}

        {camError && (
          <button
            type="button"
            onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SETUP' })}
            style={{
              marginTop: '8px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: '1px solid #fde047',
              background: '#ea580c',
              color: '#fff',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            🔓 เปิดหน้าขออนุญาตกล้องและไมค์
          </button>
        )}
      </div>

      {/* สตูดิโอไมค์สวดมนต์คาราโอเกะ เสียงก้องวิหาร Cathedral Reverb */}
      <div
        style={{
          background: '#0f172a',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ fontWeight: 800, fontSize: '13.5px', color: '#fde047' }}>
          🎙️ สวดมนต์คาราโอเกะเสียงก้องวิหาร (+{settings.economy.micChantReward} {meta.unit})
        </div>

        <div
          style={{
            background: '#020617',
            borderRadius: '12px',
            padding: '10px',
            textAlign: 'center',
            border: '1px solid #1e293b'
          }}
        >
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            วรรคที่ {verseIdx + 1} / {chants.length}
          </div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#fef08a', margin: '6px 0' }}>
            “{chants[verseIdx]}”
          </div>
          <div style={{ height: '8px', background: '#1e293b', borderRadius: '99px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${verseProgress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f59e0b, #4ade80)',
                transition: 'width 0.1s linear'
              }}
            />
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#cbd5e1' }}>
          <input
            type="checkbox"
            checked={settings.hardware.micReverbMonitor}
            onChange={(e) => {
              const checked = (e.target as HTMLInputElement).checked;
              patchSettings({
                hardware: { ...settings.hardware, micReverbMonitor: checked }
              });
              if (micActive) {
                stopKaraokeMic();
              }
            }}
          />
          <span>🔊 เปิดเสียงเอคโค่ก้องวิหารออกลำโพงสด (Cathedral Reverb)</span>
        </label>

        <button
          type="button"
          onClick={toggleKaraokeMic}
          style={{
            padding: '10px',
            borderRadius: '10px',
            border: 'none',
            background: micActive ? '#dc2626' : 'linear-gradient(135deg, #0284c7, #2563eb)',
            color: '#fff',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {micActive
            ? `⏹️ หยุดไมค์สวดมนต์ (ความดัง ${micVolume}%)`
            : '🎙️ เริ่มเปิดไมค์สวดมนต์รับพร'}
        </button>

        <button
          type="button"
          onClick={() =>
            patchSettings({
              hardware: { ...settings.hardware, useSidePanelForCamera: false }
            })
          }
          style={{
            padding: '7px',
            borderRadius: '8px',
            border: '1px solid #475569',
            background: '#1e293b',
            color: '#cbd5e1',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          ↩️ สลับกลับไปแสดงเป็นกระจกกลมลอยในหน้าแชท
        </button>
      </div>
    </div>
  );
}

const root = document.getElementById('app');
if (root) {
  render(<CameraMirrorApp />, root);
}
