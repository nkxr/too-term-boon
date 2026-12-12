import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { installCaptureSendInterceptor } from '../adapters';
import { GateDecision, SiteAdapter } from '../adapters/types';
import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS } from '../shared/defaults';
import { findSinWord, matchCharacterDialogue } from '../shared/dialogueMatcher';
import { playFaithDepletedAlarm, playSinPunishmentSound } from '../shared/soundSynth';
import { adjustFaith, patchState, subscribeStore, triggerBanner } from '../shared/storage';
import { FaithState, SettingsConfig } from '../shared/types';
import { patchUi } from '../shared/storage';
import { CameraBubbleFrame } from './components/CameraBubbleFrame';
import { JensenAscension, ReceiptBubble, StreamingGuardian } from './components/CharacterBubble';
import { KioskLockModal } from './components/KioskLockModal';
import { MiniKioskWidget } from './components/MiniKioskWidget';
import { PassiveHauntCanvas } from './components/PassiveHauntCanvas';
import { SecondPromptTrial } from './components/SecondPromptTrial';
import { SectSelectorModal } from './components/SectSelectorModal';
import { SinBouncerLayer } from './components/SinBouncerLayer';

interface Props {
  adapter: SiteAdapter;
}

type DockOffset = { right: number; bottom: number };
const DEFAULT_DOCK_OFFSET: DockOffset = { right: 20, bottom: 104 };
const DOCK_MARGIN = 8;

// ให้กล่องอยู่ในจอทั้งกล่อง ถ้าจอเล็กกว่ากล่อง ให้ขอบบนกับขอบซ้ายยังเห็น เพราะหัวจับลากอยู่ตรงนั้น
function clampDockOffset(o: DockOffset, boxW: number, boxH: number): DockOffset {
  const fit = (v: number, max: number) => Math.round(max < DOCK_MARGIN ? max : Math.min(Math.max(DOCK_MARGIN, v), max));
  return {
    right: fit(o.right, window.innerWidth - boxW - DOCK_MARGIN),
    bottom: fit(o.bottom, window.innerHeight - boxH - DOCK_MARGIN)
  };
}

export function OverlayApp({ adapter }: Props) {
  const [state, setState] = useState<FaithState>(DEFAULT_FAITH_STATE);
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [manualKioskOpen, setManualKioskOpen] = useState(false);
  const [manualSectPickerOpen, setManualSectPickerOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ right: number; bottom: number } | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  const stateRef = useRef<FaithState>(DEFAULT_FAITH_STATE);
  const settingsRef = useRef<SettingsConfig>(DEFAULT_SETTINGS);

  useEffect(() => {
    return subscribeStore((snap) => {
      stateRef.current = snap.state;
      settingsRef.current = snap.settings;
      setState(snap.state);
      setSettings(snap.settings);
      setLoaded(true);
    });
  }, []);

  // คำสั่งจาก popup ขวาบน (เปิดตู้ / เลือกสาย / เช็กว่าหน้านี้มีตู้บุญไหม)
  useEffect(() => {
    const onMsg = (msg: { type?: string }, _sender: unknown, reply: (r: unknown) => void) => {
      if (!msg || typeof msg.type !== 'string') return false;
      if (msg.type === 'TERMBOON_PING') {
        reply({ ok: true, site: adapter.name });
        return false;
      }
      if (msg.type === 'TERMBOON_OPEN_KIOSK') {
        setManualKioskOpen(true);
        reply({ ok: true });
        return false;
      }
      if (msg.type === 'TERMBOON_OPEN_SECT_PICKER') {
        setManualSectPickerOpen(true);
        reply({ ok: true });
        return false;
      }
      return false;
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, [adapter]);

  // 1. ติดตั้งตัวดักปุ่มส่งแบบ Capture Phase (ไม่แก้ไขข้อความในช่องพิมพ์แม้แต่อักขระเดียว!)
  useEffect(() => {
    return installCaptureSendInterceptor(adapter, {
      evaluateSendGate: (promptText: string): GateDecision => {
        const curState = stateRef.current;
        const curSettings = settingsRef.current;

        if (curSettings.emergencyBypass) {
          return { block: false };
        }
        if (!curState.sect) {
          return { block: true, reason: 'no_sect' };
        }
        if (curState.sinRemaining > 0) {
          return { block: true, reason: 'sin_active' };
        }

        // เช็กคำบาป (ด่า AI) เว้นแต่เพิ่งไถ่บาปครบ 10 ครั้งให้ส่งข้อความเดิมต่อได้ 1 ครั้ง
        if (!curState.sinPardonedOnce) {
          const foundSin = findSinWord(promptText, curSettings.sinWords);
          if (foundSin) {
            return { block: true, reason: 'sin_word', sinWord: foundSin };
          }
        }

        // ด่านบังคับ Prompt ครั้งที่ 2 หลังกด Demo Reset (100% deterministic!)
        if (curState.demoLockPrompt2 && curState.promptCount === 1 && !curState.prompt2TrialCleared) {
          return { block: true, reason: 'prompt2_trial' };
        }

        // ถ้าแต้มบุญ <= 0 บล็อกการส่งแล้วปล่อยตู้เติมบุญหล่นลงมาล็อก
        if (curState.faith <= 0) {
          return { block: true, reason: 'no_faith' };
        }

        return { block: false };
      },

      onBlockedSend: async (decision: GateDecision) => {
        const curState = stateRef.current;
        const curSettings = settingsRef.current;
        const sect = curState.sect || 'buddhism';

        if (decision.reason === 'no_sect') {
          setManualSectPickerOpen(true);
          return;
        }

        if (decision.reason === 'sin_active') {
          playSinPunishmentSound(sect, curSettings.hardware.soundEnabled);
          return;
        }

        if (decision.reason === 'sin_word') {
          playSinPunishmentSound(sect, curSettings.hardware.soundEnabled);
          const count = curSettings.economy.sinClickTargetCount;
          await patchState({
            sinRemaining: count,
            sinTotal: count,
            sinTriggerId: Date.now(),
            lastSinWordFound: decision.sinWord || 'คำต้องห้าม'
          });
          const sinLine = matchCharacterDialogue('', sect, 'onSin', curSettings);
          await triggerBanner(sinLine, 'onSin', sect);
          return;
        }

        if (decision.reason === 'prompt2_trial') {
          await patchState({ prompt2TrialActive: true });
          return;
        }

        if (decision.reason === 'no_faith') {
          playFaithDepletedAlarm(curSettings.hardware.soundEnabled);
          await patchState({ kioskLocked: true });
          const lowLine = matchCharacterDialogue('', sect, 'onLowFaith', curSettings);
          await triggerBanner(lowLine, 'onLowFaith', sect);
        }
      },

      onAllowedSend: async (promptText: string) => {
        const curState = stateRef.current;
        const curSettings = settingsRef.current;
        if (curSettings.emergencyBypass || !curState.sect) return;

        // หัก 0 บุญตอนกดส่ง! เพิ่มตัวนับ Prompt และเด้งตัวละครพูดตาม Keyword
        const nextCount = curState.promptCount + 1;
        await patchState({
          promptCount: nextCount,
          sinPardonedOnce: false,
          prompt2TrialActive: false,
          ...(curState.promptCount === 1 ? { prompt2TrialCleared: false } : {})
        });

        const line = matchCharacterDialogue(promptText, curState.sect, 'onSend', curSettings);
        await triggerBanner(line, 'onSend', curState.sect);
      }
    });
  }, [adapter]);

  // 2. ลูปตรวจจับ AI กำลังพิมพ์ตอบ (Streaming Drain Loop ทุก 250ms)
  useEffect(() => {
    let wasStreamingLocal = false;

    const interval = window.setInterval(async () => {
      const curSettings = settingsRef.current;
      const curState = stateRef.current;

      if (curSettings.emergencyBypass) {
        if (wasStreamingLocal) {
          wasStreamingLocal = false;
          await patchState({ aiIsStreaming: false });
        }
        return;
      }

      const streamingNow = adapter.isStreaming();

      if (streamingNow && !wasStreamingLocal) {
        wasStreamingLocal = true;
        await patchState({ aiIsStreaming: true });
      } else if (!streamingNow && wasStreamingLocal) {
        wasStreamingLocal = false;
        await patchState({ aiIsStreaming: false });
        if (curState.sect && curState.faith > 0) {
          const finishLine = matchCharacterDialogue('', curState.sect, 'onFinish', curSettings);
          await triggerBanner(finishLine, 'onFinish', curState.sect);
        }
        return;
      }

      if (!streamingNow) return;

      // เช็กโหมดบังคับพนมมือค้างขณะ AI พิมพ์
      if (curSettings.hardware.requireHandsWhileStreaming && Date.now() - curState.lastPrayHeartbeat > 2500) {
        adapter.clickStop();
        wasStreamingLocal = false;
        playFaithDepletedAlarm(curSettings.hardware.soundEnabled);
        await patchState({ aiIsStreaming: false });
        if (curState.sect) {
          await triggerBanner(
            'ศรัทธาขาดตอน ปล่อยมือจากการพนมกลางคัน คำตอบจึงถูกตัดจบตรงนี้',
            'onLowFaith',
            curState.sect
          );
        }
        return;
      }

      // หักแต้มบุญตามเวลาที่ AI กำลังพิมพ์จริง (เช่น 5 บุญ/วินาที = 1.25 ต่อ 250ms)
      const drainTick = curSettings.economy.drainPerSecond / 4;
      const updated = await adjustFaith(-drainTick);

      // ทันทีที่แต้มบุญหมดถึง 0 กลางคัน -> สั่งกดปุ่ม Stop ของเว็บ AI ทันที + ตู้เติมบุญหล่นลงมาล็อก!
      if (updated.faith <= 0) {
        adapter.clickStop();
        wasStreamingLocal = false;
        playFaithDepletedAlarm(curSettings.hardware.soundEnabled);
        await patchState({
          faith: 0,
          aiIsStreaming: false,
          kioskLocked: true
        });
        if (curState.sect) {
          const outLine = matchCharacterDialogue('', curState.sect, 'onLowFaith', curSettings);
          await triggerBanner(outLine, 'onLowFaith', curState.sect);
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [adapter]);

  // กล่องป้ายยึดขอบล่าง พอมีสลิปหรือกล้องโผล่มา กล่องจะสูงขึ้นจนหัวจับลากหลุดขอบบน
  // คอยวัดขนาดจริงแล้วดันกล่องกลับเข้ามาในจอทุกครั้งที่ขนาดกล่องหรือหน้าต่างเปลี่ยน
  const [fitOffset, setFitOffset] = useState<DockOffset | null>(null);
  const [, setLayoutTick] = useState(0);
  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const bump = () => setLayoutTick((t) => t + 1);
    const ro = new ResizeObserver(bump);
    ro.observe(el);
    window.addEventListener('resize', bump);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', bump);
    };
  }, [loaded, settings.emergencyBypass]);
  useLayoutEffect(() => {
    if (dragOffset) return;
    const el = dockRef.current;
    if (!el) return;
    const base = settings.ui.widgetOffset || DEFAULT_DOCK_OFFSET;
    const fitted = clampDockOffset(base, el.offsetWidth, el.offsetHeight);
    const next = fitted.right === base.right && fitted.bottom === base.bottom ? null : fitted;
    if (next?.right !== fitOffset?.right || next?.bottom !== fitOffset?.bottom) {
      setFitOffset(next);
    }
  });

  if (!loaded || settings.emergencyBypass) {
    return null;
  }

  // ลากย้ายกลุ่มป้ายตู้บุญ (ป้าย + สลิป + กล้อง) แล้วจำตำแหน่งไว้
  const offset = dragOffset || fitOffset || settings.ui.widgetOffset || DEFAULT_DOCK_OFFSET;
  const startDrag = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const base = { ...offset };
    const boxW = dockRef.current?.offsetWidth || 260;
    const boxH = dockRef.current?.offsetHeight || 200;
    let moved = false;
    let latest = base;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      latest = clampDockOffset({ right: base.right - dx, bottom: base.bottom - dy }, boxW, boxH);
      setDragOffset(latest);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      if (moved) {
        // กันไม่ให้การปล่อยเมาส์หลังลากกลายเป็นการคลิกปุ่ม
        const swallow = (ce: Event) => {
          ce.stopPropagation();
          ce.preventDefault();
        };
        dockRef.current?.addEventListener('click', swallow, { capture: true, once: true });
        window.setTimeout(() => dockRef.current?.removeEventListener('click', swallow, true), 60);
        patchUi({ widgetOffset: latest }).finally(() => setDragOffset(null));
      }
    };
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onUp, true);
  };

  const cameraAvailable =
    settings.hardware.setupCompleted &&
    settings.hardware.enableCamera &&
    !settings.hardware.useSidePanelForCamera;

  const showSectModal = !state.sect || manualSectPickerOpen;
  const showKioskModal =
    !showSectModal &&
    state.sinRemaining <= 0 &&
    !state.prompt2TrialActive &&
    (state.kioskLocked || manualKioskOpen);

  return (
    <div class="tb-root">
      <PassiveHauntCanvas state={state} settings={settings} onOpenKiosk={() => setManualKioskOpen(true)} />

      <JensenAscension state={state} settings={settings} />

      <div
        ref={dockRef}
        class={`tb-dock ${dragOffset ? 'is-dragging' : ''}`}
        style={{ right: `${offset.right}px`, bottom: `${offset.bottom}px` }}
      >
        <div class="tb-dock-col">
          <ReceiptBubble state={state} settings={settings} />
          <StreamingGuardian state={state} settings={settings} />
        </div>
        <div class="tb-dock-col">
          <CameraBubbleFrame state={state} settings={settings} />
          {settings.ui.showWidget && (
            <MiniKioskWidget
              state={state}
              settings={settings}
              onOpenKiosk={() => setManualKioskOpen(true)}
              onOpenSectPicker={() => setManualSectPickerOpen(true)}
              onDragStart={startDrag}
              cameraAvailable={cameraAvailable}
            />
          )}
        </div>
      </div>

      {showSectModal && (
        <SectSelectorModal
          settings={settings}
          currentSect={state.sect}
          onClose={() => setManualSectPickerOpen(false)}
        />
      )}

      {state.prompt2TrialActive && !showSectModal && <SecondPromptTrial state={state} settings={settings} />}

      {showKioskModal && (
        <KioskLockModal
          state={state}
          settings={settings}
          isHardLocked={state.kioskLocked || state.faith <= 0}
          onClose={() => setManualKioskOpen(false)}
        />
      )}

      <SinBouncerLayer state={state} settings={settings} />
    </div>
  );
}
