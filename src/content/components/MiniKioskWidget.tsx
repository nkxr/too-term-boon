import { useEffect, useRef, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { playKioskCoin } from '../../shared/soundSynth';
import { adjustFaith, patchState } from '../../shared/storage';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
  onOpenKiosk: () => void;
  onOpenSectPicker: () => void;
}

export function MiniKioskWidget({ state, settings, onOpenKiosk, onOpenSectPicker }: Props) {
  const [holdingPray, setHoldingPray] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const meta = state.sect ? SECT_META[state.sect] : null;
  const displayFaith = Math.max(0, Math.ceil(state.faith));
  const isLow = displayFaith < settings.economy.lowFaithThreshold;
  const pct = Math.min(100, Math.max(0, displayFaith));

  useEffect(() => {
    if (!holdingPray) {
      if (holdTimerRef.current) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      return;
    }

    const ratePerTick = settings.economy.cameraPrayPerSecond / 4;
    patchState({ lastPrayHeartbeat: Date.now(), isPrayingNow: true });

    holdTimerRef.current = window.setInterval(() => {
      adjustFaith(ratePerTick, {
        lastPrayHeartbeat: Date.now(),
        isPrayingNow: true
      });
    }, 250);

    return () => {
      if (holdTimerRef.current) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      patchState({ isPrayingNow: false });
    };
  }, [holdingPray, settings.economy.cameraPrayPerSecond]);

  return (
    <div
      class={`tb-mini-kiosk ${isLow ? 'tb-mini-low' : ''} ${state.aiIsStreaming ? 'tb-mini-streaming' : ''}`}
      style={{
        '--sect-accent': meta?.accentColor || '#f97316'
      } as Record<string, string>}
    >
      <div class="tb-mini-header">
        <button
          type="button"
          class="tb-mini-sect-btn"
          title="คลิกเพื่อเปลี่ยนศาสนา / นิกาย"
          onClick={onOpenSectPicker}
        >
          <span>{meta ? meta.emoji : '🏧'}</span>
          <span>{meta ? meta.name : 'เลือกนิกาย'}</span>
        </button>
        <span class="tb-mini-count">
          {displayFaith} <small>{meta ? meta.unit : 'บุญ'}</small>
        </span>
      </div>

      <div class="tb-mini-bar-track">
        <div
          class="tb-mini-bar-fill"
          style={{
            width: `${pct}%`,
            background: isLow
              ? 'linear-gradient(90deg, #ef4444, #f97316)'
              : meta?.bgGradient || 'linear-gradient(90deg, #f59e0b, #fde047)'
          }}
        />
      </div>

      {state.aiIsStreaming && (
        <div class="tb-mini-drain-tag">
          ⚡ กำลังเผา{meta ? meta.unit : 'บุญ'} -{settings.economy.drainPerSecond}/วิ
        </div>
      )}

      <div class="tb-mini-actions">
        <button
          type="button"
          class="tb-mini-open-btn"
          onClick={() => {
            playKioskCoin(settings.hardware.soundEnabled);
            onOpenKiosk();
          }}
        >
          🏧 ตู้เติมบุญ
        </button>

        <button
          type="button"
          class={`tb-mini-pray-btn ${holdingPray || state.isPrayingNow ? 'active' : ''}`}
          title="กดคลิกค้างเพื่อพนมมือเติมบุญ (หรือใช้เลี้ยงสถานะขณะ AI พิมพ์)"
          onPointerDown={() => setHoldingPray(true)}
          onPointerUp={() => setHoldingPray(false)}
          onPointerLeave={() => setHoldingPray(false)}
          onPointerCancel={() => setHoldingPray(false)}
        >
          🙏 {holdingPray || state.isPrayingNow ? 'กำลังพนมมือ...' : 'พนมมือค้าง'}
        </button>
      </div>
    </div>
  );
}
