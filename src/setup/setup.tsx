import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { DEFAULT_SETTINGS } from '../shared/defaults';
import { playDivineSuccess } from '../shared/soundSynth';
import { getStore, patchSettings } from '../shared/storage';

type PresetChoice = 'both' | 'cam_only' | 'mic_only' | 'none';

function SetupApp() {
  const [choice, setChoice] = useState<PresetChoice>('both');
  const [granted, setGranted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [micLevel, setMicLevel] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopPreview = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    getStore().then(({ settings }) => {
      const { enableCamera, enableMic } = settings.hardware;
      if (enableCamera && enableMic) setChoice('both');
      else if (enableCamera) setChoice('cam_only');
      else if (enableMic) setChoice('mic_only');
      else setChoice('none');
    });
    return () => stopPreview();
  }, []);

  const requestHardwarePermission = async () => {
    setErrorMsg('');
    stopPreview();

    const wantCam = choice === 'both' || choice === 'cam_only';
    const wantMic = choice === 'both' || choice === 'mic_only';

    if (!wantCam && !wantMic) {
      setGranted(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: wantCam ? { width: 320, height: 320, facingMode: 'user' } : false,
        audio: wantMic
      });
      streamRef.current = stream;
      setGranted(true);
      playDivineSuccess(true);

      if (wantCam && videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      if (wantMic) {
        const ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(buf);
          const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          rafRef.current = window.requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (err) {
      setGranted(false);
      setErrorMsg(
        `ไม่สามารถเปิดกล้อง/ไมค์ได้ (${err instanceof Error ? err.message : String(err)}) สามารถเลือกโหมดไร้กล้อง-ไร้ไมค์แทนได้ 100%`
      );
    }
  };

  const handleSaveAndFinish = async () => {
    stopPreview();
    const enableCamera = choice === 'both' || choice === 'cam_only';
    const enableMic = choice === 'both' || choice === 'mic_only';
    const store = await getStore().catch(() => ({ settings: DEFAULT_SETTINGS }));
    await patchSettings({
      hardware: {
        ...store.settings.hardware,
        setupCompleted: true,
        enableCamera,
        enableMic,
        useSidePanelForCamera: false
      }
    });
    playDivineSuccess(true);
    setSavedMsg('✅ บันทึกการตั้งค่าเรียบร้อย! เปิดเว็บ AI ด้านล่างเพื่อเริ่มเติมบุญได้เลย');
  };

  const options: { id: PresetChoice; icon: string; title: string; desc: string }[] = [
    {
      id: 'both',
      icon: '📷 + 🎙️',
      title: 'มีทั้งกล้องเว็บแคมและไมโครโฟน (แนะนำสำหรับโชว์เดโม่!)',
      desc: 'พนมมือหน้ากล้อง (+4/วิ), ชูขวดน้ำแดงแฟนต้า (+100), และสวดมนต์เสียงก้องวิหาร (+80)'
    },
    {
      id: 'cam_only',
      icon: '📷',
      title: 'มีเฉพาะกล้องเว็บแคม',
      desc: 'เปิดกระจกกลมมุมจอจับท่าพนมมือและชูของเซ่นสีแดง + เคาะ/พิมพ์สวดบนคีย์บอร์ด'
    },
    {
      id: 'mic_only',
      icon: '🎙️',
      title: 'มีเฉพาะไมโครโฟน',
      desc: 'สวดมนต์คาราโอเกะพร้อมเสียงเอคโค่ก้องวิหาร + เคาะ/พิมพ์สวดบนคีย์บอร์ด'
    },
    {
      id: 'none',
      icon: '⌨️',
      title: 'ไม่มีกล้องและไม่มีไมค์ (โหมดคีย์บอร์ด & เมาส์ล้วน)',
      desc: 'เล่นได้ครบ 100% ด้วยการรัว Spacebar เคาะบักฮื้อ, พิมพ์บทสวดห้ามก๊อปวาง และกดพนมมือค้าง'
    }
  ];

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '680px',
        background: '#0f172a',
        border: '3px solid #f97316',
        borderRadius: '24px',
        padding: '28px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.65)'
      }}
    >
      <div
        style={{
          display: 'inline-block',
          background: 'linear-gradient(90deg, #ea580c, #f59e0b)',
          padding: '5px 14px',
          borderRadius: '99px',
          fontWeight: 900,
          fontSize: '12px',
          marginBottom: '10px'
        }}
      >
        🏧 ตู้เติมบุญ AI • ตั้งค่าอุปกรณ์ครั้งแรก
      </div>

      <h1 style={{ margin: '0 0 8px', fontSize: '24px', color: '#fde047' }}>
        เครื่องของคุณมีอุปกรณ์เสริมศรัทธาแบบใดบ้าง?
      </h1>
      <p style={{ margin: '0 0 18px', color: '#cbd5e1', fontSize: '14px', lineHeight: 1.5 }}>
        การกดอนุญาตสิทธิ์กล้องและไมค์ในหน้านี้เพียง 1 ครั้ง จะทำให้กระจกส่องศรัทธามุมจอของ ChatGPT,
        Gemini และ Claude เปิดใช้งานได้ทันทีโดยไม่ติดบล็อกของเบราว์เซอร์
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
        {options.map((opt) => {
          const active = choice === opt.id;
          return (
            <label
              key={opt.id}
              onClick={() => {
                stopPreview();
                setGranted(opt.id === 'none');
                setChoice(opt.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 16px',
                borderRadius: '14px',
                border: active ? '2px solid #fde047' : '1px solid #334155',
                background: active ? 'rgba(249, 115, 22, 0.14)' : '#1e293b',
                cursor: 'pointer'
              }}
            >
              <input type="radio" name="hw" checked={active} readOnly />
              <div style={{ fontSize: '22px', width: '58px', textAlign: 'center' }}>{opt.icon}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '14.5px', color: '#f8fafc' }}>
                  {opt.title}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  {opt.desc}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {choice !== 'none' && (
        <div
          style={{
            background: '#020617',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '18px',
            textAlign: 'center'
          }}
        >
          <button
            type="button"
            onClick={requestHardwarePermission}
            style={{
              padding: '11px 20px',
              borderRadius: '12px',
              border: '2px solid #fde047',
              background: 'linear-gradient(135deg, #0284c7, #2563eb)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            🔓 กดอนุญาตสิทธิ์กล้อง / ไมค์ 1 ครั้ง (พร้อมทดสอบสัญญาณ)
          </button>

          {granted && (
            <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              {(choice === 'both' || choice === 'cam_only') && (
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  style={{
                    width: '150px',
                    height: '150px',
                    borderRadius: '999px',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    border: '3px solid #4ade80'
                  }}
                />
              )}
              {(choice === 'both' || choice === 'mic_only') && (
                <div style={{ width: '240px' }}>
                  <div style={{ fontSize: '11.5px', color: '#86efac', marginBottom: '4px' }}>
                    🎙️ ระดับเสียงไมโครโฟน: {micLevel}%
                  </div>
                  <div style={{ height: '8px', background: '#1e293b', borderRadius: '99px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${micLevel}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #22c55e, #fde047)'
                      }}
                    />
                  </div>
                </div>
              )}
              <div style={{ fontSize: '12.5px', color: '#4ade80', fontWeight: 700 }}>
                ✅ ได้รับสิทธิ์เรียบร้อย! กระจกกล้องมุมจอพร้อมทำงานทันที
              </div>
            </div>
          )}

          {errorMsg && (
            <div style={{ marginTop: '10px', color: '#fca5a5', fontSize: '12.5px' }}>
              ⚠️ {errorMsg}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleSaveAndFinish}
        style={{
          width: '100%',
          padding: '14px',
          borderRadius: '14px',
          border: 'none',
          background: 'linear-gradient(135deg, #16a34a, #22c55e)',
          color: '#fff',
          fontWeight: 900,
          fontSize: '15px',
          cursor: 'pointer'
        }}
      >
        ✅ บันทึกโหมดนี้และเริ่มต้นใช้งานตู้เติมบุญ AI
      </button>

      {savedMsg && (
        <div
          style={{
            marginTop: '14px',
            background: '#14532d',
            border: '1px solid #4ade80',
            borderRadius: '12px',
            padding: '12px',
            textAlign: 'center'
          }}
        >
          <div style={{ fontWeight: 800, fontSize: '13.5px', marginBottom: '8px' }}>{savedMsg}</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href="https://chatgpt.com"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#fde047', fontWeight: 700, fontSize: '13px' }}
            >
              เปิด ChatGPT
            </a>
            <span>•</span>
            <a
              href="https://gemini.google.com"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#fde047', fontWeight: 700, fontSize: '13px' }}
            >
              เปิด Google Gemini
            </a>
            <span>•</span>
            <a
              href="https://claude.ai"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#fde047', fontWeight: 700, fontSize: '13px' }}
            >
              เปิด Claude
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

const root = document.getElementById('app');
if (root) {
  render(<SetupApp />, root);
}
