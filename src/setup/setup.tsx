import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import '../shared/fonts.css';
import '../shared/theme.css';
import '../shared/pages.css';
import { DEFAULT_SETTINGS } from '../shared/defaults';
import { Icon, IconName } from '../shared/icons';
import { playDivineSuccess } from '../shared/soundSynth';
import { getStore, patchSettings } from '../shared/storage';

type PresetChoice = 'both' | 'cam_only' | 'mic_only' | 'none';

const OPTIONS: { id: PresetChoice; icons: IconName[]; title: string; desc: string }[] = [
  {
    id: 'both',
    icons: ['camera', 'mic'],
    title: 'มีทั้งกล้องและไมค์',
    desc: 'พนมมือหน้ากล้อง ชูขวดน้ำแดง และสวดออกไมค์เสียงก้องวิหาร เหมาะกับโชว์เดโม่ที่สุด'
  },
  {
    id: 'cam_only',
    icons: ['camera'],
    title: 'มีเฉพาะกล้อง',
    desc: 'กระจกกล้องจับท่าพนมมือและของเซ่นสีแดง ส่วนที่เหลือเล่นด้วยคีย์บอร์ด'
  },
  {
    id: 'mic_only',
    icons: ['mic'],
    title: 'มีเฉพาะไมค์',
    desc: 'สวดคาราโอเกะเสียงก้องวิหาร ส่วนที่เหลือเล่นด้วยคีย์บอร์ด'
  },
  {
    id: 'none',
    icons: ['keyboard'],
    title: 'ไม่มีทั้งคู่ ใช้คีย์บอร์ดกับเมาส์',
    desc: 'เล่นได้ครบ รัว Spacebar เคาะ พิมพ์บทสวด และกดพนมมือค้าง'
  }
];

const AI_SITES = [
  { label: 'ChatGPT', url: 'https://chatgpt.com/' },
  { label: 'Gemini', url: 'https://gemini.google.com/app' },
  { label: 'Claude', url: 'https://claude.ai/new' }
];

function SetupApp() {
  const [choice, setChoice] = useState<PresetChoice>('both');
  const [granted, setGranted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saved, setSaved] = useState(false);
  const [micLevel, setMicLevel] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopPreview = () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    getStore().then(({ settings }) => {
      const { enableCamera, enableMic, setupCompleted } = settings.hardware;
      if (setupCompleted) setSaved(true);
      if (enableCamera && enableMic) setChoice('both');
      else if (enableCamera) setChoice('cam_only');
      else if (enableMic) setChoice('mic_only');
      else setChoice('none');
    });
    return () => stopPreview();
  }, []);

  const wantCam = choice === 'both' || choice === 'cam_only';
  const wantMic = choice === 'both' || choice === 'mic_only';

  const requestPermission = async () => {
    setErrorMsg('');
    stopPreview();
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
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        ctx.createMediaStreamSource(stream).connect(analyser);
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
      const name = err instanceof Error ? err.name : '';
      setErrorMsg(
        name === 'NotAllowedError'
          ? 'เบราว์เซอร์ไม่ได้อนุญาต ลองกดรูปกล้องที่ช่องที่อยู่ด้านบนแล้วเลือกอนุญาต หรือเลือกโหมดไม่ใช้กล้องแทนก็ได้'
          : name === 'NotFoundError'
            ? 'หากล้องหรือไมค์ในเครื่องนี้ไม่เจอ เลือกโหมดที่ตรงกับเครื่องได้เลย'
            : `เปิดกล้องหรือไมค์ไม่ได้ (${name || 'ไม่ทราบสาเหตุ'}) เลือกโหมดไม่ใช้กล้องแทนได้`
      );
    }
  };

  const saveAndFinish = async () => {
    stopPreview();
    const store = await getStore().catch(() => ({ settings: DEFAULT_SETTINGS }));
    await patchSettings({
      hardware: {
        ...store.settings.hardware,
        setupCompleted: true,
        enableCamera: wantCam,
        enableMic: wantMic,
        useSidePanelForCamera: false
      },
      ui: { ...store.settings.ui, showCamera: wantCam }
    });
    playDivineSuccess(true);
    setSaved(true);
  };

  const canSave = choice === 'none' || granted;

  return (
    <div class="pg">
      <header class="tb-casing pg-head">
        <div class="tb-brand">
          <span class="tb-brand-mark">
            <Icon name="kiosk" size={17} />
          </span>
          <div>
            <div>ตู้เติมบุญ AI</div>
            <div class="tb-brand-sub">ตั้งค่าครั้งแรก ใช้เวลาประมาณ 1 นาที</div>
          </div>
        </div>
      </header>

      <main class="pg-main pg-narrow">
        <h1 class="pg-title">พร้อมตั้งตู้บุญในเครื่องนี้</h1>
        <p class="pg-lead">ทำ 3 ขั้นด้านล่าง แล้วเปิด ChatGPT, Gemini หรือ Claude ตู้บุญจะขึ้นมาเองที่มุมจอ</p>

        <section class="pg-step tb-panel">
          <div class="pg-step-num">1</div>
          <div class="pg-step-body">
            <h2>ปักหมุดตู้บุญไว้ขวาบน</h2>
            <p>
              กดรูปจิ๊กซอว์ที่มุมขวาบนของ Chrome แล้วกดรูปหมุดข้างชื่อ <b>ตู้เติมบุญ AI</b>
              ไอคอนตู้สีแดงจะอยู่บนแถบตลอด กดเมื่อไหร่ก็เปิดหน้าควบคุมได้ หรือกดคีย์ลัด <span class="tb-kbd">Alt</span> +{' '}
              <span class="tb-kbd">Shift</span> + <span class="tb-kbd">K</span>
            </p>
            <div class="pg-toolbar" aria-hidden="true">
              <span class="pg-toolbar-url">chatgpt.com</span>
              <span class="pg-toolbar-ic">
                <Icon name="puzzle" size={17} />
              </span>
              <span class="pg-toolbar-arrow">
                <Icon name="pin" size={15} />
              </span>
              <span class="pg-toolbar-kiosk">
                <img src="/assets/kiosk-icon-32.png" width="20" height="20" alt="" />
              </span>
            </div>
          </div>
        </section>

        <section class="pg-step tb-panel">
          <div class="pg-step-num">2</div>
          <div class="pg-step-body">
            <h2>เครื่องนี้มีอะไรบ้าง</h2>
            <div class="pg-choices" role="radiogroup">
              {OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={choice === opt.id}
                  class={`pg-choice ${choice === opt.id ? 'is-on' : ''}`}
                  onClick={() => {
                    stopPreview();
                    setGranted(opt.id === 'none');
                    setErrorMsg('');
                    setChoice(opt.id);
                  }}
                >
                  <span class="pg-choice-radio" />
                  <span class="pg-choice-icons">
                    {opt.icons.map((ic) => (
                      <Icon key={ic} name={ic} size={20} />
                    ))}
                  </span>
                  <span class="pg-choice-text">
                    <b>{opt.title}</b>
                    <small>{opt.desc}</small>
                  </span>
                </button>
              ))}
            </div>

            {choice !== 'none' && (
              <div class="pg-perm tb-inset">
                <button type="button" class="tb-btn tb-btn--ink" onClick={requestPermission}>
                  <Icon name="unlock" size={17} />
                  {granted ? 'ทดสอบอีกครั้ง' : 'อนุญาตกล้องและไมค์ 1 ครั้ง'}
                </button>
                <p class="pg-small">กดอนุญาตในหน้านี้ครั้งเดียว กระจกกล้องบนเว็บ AI จะใช้ได้ทันที</p>
                {granted && (
                  <div class="pg-preview">
                    {wantCam && <video ref={videoRef} muted playsInline class="pg-video" />}
                    {wantMic && (
                      <div class="pg-mic">
                        <div class="tb-label">ระดับเสียงไมค์ ลองพูดดู</div>
                        <div class="tb-meter">
                          <i style={{ width: `${micLevel}%` }} />
                        </div>
                      </div>
                    )}
                    <div class="pg-ok">
                      <Icon name="check" size={17} stroke={3} /> ได้รับอนุญาตแล้ว
                    </div>
                  </div>
                )}
                {errorMsg && (
                  <div class="pg-err">
                    <Icon name="alert" size={16} /> {errorMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section class="pg-step tb-panel">
          <div class="pg-step-num">3</div>
          <div class="pg-step-body">
            <h2>บันทึก แล้วเปิดเว็บ AI</h2>
            <button
              type="button"
              class="tb-btn tb-btn--red tb-btn--lg"
              disabled={!canSave}
              onClick={saveAndFinish}
            >
              <Icon name="check" size={18} stroke={2.5} />
              บันทึกการตั้งค่า
            </button>
            {!canSave && <p class="pg-small">กดอนุญาตในขั้นที่ 2 ก่อน หรือเลือกโหมดไม่ใช้กล้อง</p>}
            {saved && (
              <div class="pg-done">
                <p>เรียบร้อย เปิดเว็บไหนก็ได้ แล้วเลือกสายที่หน้าต่างแรก</p>
                <div class="pg-sites">
                  {AI_SITES.map((s) => (
                    <a key={s.label} class="tb-btn" href={s.url} target="_blank" rel="noreferrer">
                      {s.label}
                      <Icon name="external" size={14} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

const root = document.getElementById('app');
if (root) render(<SetupApp />, root);
