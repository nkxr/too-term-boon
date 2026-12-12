import { useEffect, useRef, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { Icon, SECT_ICON } from '../../shared/icons';
import { playKioskCoin } from '../../shared/soundSynth';
import { adjustFaith, patchState, patchUi } from '../../shared/storage';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
  onOpenKiosk: () => void;
  onOpenSectPicker: () => void;
  /** เริ่มลากทั้งกลุ่ม (ป้าย + สลิป + กล้อง) */
  onDragStart: (e: PointerEvent) => void;
  cameraAvailable: boolean;
}

/**
 * ป้ายตู้บุญมุมจอ: ดูยอดคงเหลือ เปิดตู้เติมบุญ และกดพนมมือค้าง
 * ย่อได้ ลากย้ายได้ ซ่อนได้จาก popup
 */
export function MiniKioskWidget({
  state,
  settings,
  onOpenKiosk,
  onOpenSectPicker,
  onDragStart,
  cameraAvailable
}: Props) {
  const [holdingPray, setHoldingPray] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const meta = state.sect ? SECT_META[state.sect] : null;
  const displayFaith = Math.max(0, Math.ceil(state.faith));
  const isLow = displayFaith < settings.economy.lowFaithThreshold;
  const pct = Math.min(100, Math.max(0, displayFaith));
  const collapsed = settings.ui.widgetCollapsed;
  const locked = state.kioskLocked || state.sinRemaining > 0 || state.prompt2TrialActive;

  useEffect(() => {
    if (!holdingPray) return;
    const ratePerTick = settings.economy.cameraPrayPerSecond / 4;
    patchState({ lastPrayHeartbeat: Date.now(), isPrayingNow: true });
    holdTimerRef.current = window.setInterval(() => {
      adjustFaith(ratePerTick, { lastPrayHeartbeat: Date.now(), isPrayingNow: true });
    }, 250);
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
      patchState({ isPrayingNow: false });
    };
  }, [holdingPray, settings.economy.cameraPrayPerSecond]);

  let status = 'พร้อมรับคำขอ';
  if (!state.sect) status = 'ยังไม่ได้เลือกสาย';
  else if (state.sinRemaining > 0) status = `ไถ่บาปอีก ${state.sinRemaining} ครั้ง`;
  else if (state.kioskLocked || displayFaith <= 0) status = 'ล็อกอยู่ ต้องเติมก่อน';
  else if (state.aiIsStreaming) status = `กำลังตอบ -${settings.economy.drainPerSecond}/วิ`;
  else if (holdingPray || state.isPrayingNow) status = `พนมมือ +${settings.economy.cameraPrayPerSecond}/วิ`;
  else if (isLow) status = 'ใกล้หมด รีบเติม';

  const sectClass = state.sect ? `tb-sect-${state.sect}` : '';

  if (collapsed) {
    return (
      <div
        class={`tb-widget tb-widget--mini ${sectClass} ${isLow ? 'is-low' : ''} ${
          state.aiIsStreaming ? 'is-burning' : ''
        }`}
        onPointerDown={onDragStart}
      >
        <button
          type="button"
          class="tb-mini-face"
          title="ขยายป้ายตู้บุญ (ลากเพื่อย้ายตำแหน่ง)"
          onClick={() => patchUi({ widgetCollapsed: false })}
        >
          <span class="tb-mini-casing" />
          <span class="tb-lcd tb-mini-lcd">
            <span class="tb-seg" data-ghost="888">
              <span>{displayFaith > 999 ? '999' : displayFaith}</span>
            </span>
          </span>
          <span class="tb-mini-slot" />
        </button>
      </div>
    );
  }

  return (
    <div
      class={`tb-widget ${sectClass} ${isLow ? 'is-low' : ''} ${
        state.aiIsStreaming ? 'is-burning' : ''
      } ${locked ? 'is-locked' : ''}`}
    >
      <div class="tb-casing tb-widget-head" onPointerDown={onDragStart} title="ลากเพื่อย้ายตำแหน่ง">
        <span class="tb-brand-mark tb-brand-mark--sm">
          <Icon name="kiosk" size={15} />
        </span>
        <button
          type="button"
          class="tb-widget-sect"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onOpenSectPicker}
          title="เปลี่ยนสาย"
        >
          {meta && <Icon name={SECT_ICON[state.sect!]} size={14} />}
          <span>{meta ? meta.shortName : 'เลือกสาย'}</span>
        </button>
        <span class="tb-widget-grip">
          <Icon name="grip" size={14} />
        </span>
        <button
          type="button"
          class="tb-widget-iconbtn"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => patchUi({ widgetCollapsed: true })}
          title="ย่อป้าย"
        >
          <Icon name="minus" size={15} />
        </button>
      </div>

      <div class="tb-widget-body">
        <div class="tb-lcd tb-widget-lcd">
          <div class="tb-widget-lcd-top">
            <span>{meta ? meta.unit : 'แต้มบุญ'}</span>
            <span class={`tb-lcd-dot ${state.aiIsStreaming ? 'on' : ''}`} />
          </div>
          <div class="tb-widget-lcd-num">
            <span class="tb-seg" data-ghost="8888">
              <span>{displayFaith > 9999 ? '9999' : displayFaith}</span>
            </span>
          </div>
          <div class="tb-widget-lcd-status">{status}</div>
        </div>

        <div class={`tb-meter ${isLow ? 'is-low' : ''}`}>
          <i style={{ width: `${pct}%` }} />
        </div>

        <div class="tb-widget-actions">
          <button
            type="button"
            class="tb-btn tb-btn--red tb-btn--sm"
            onClick={() => {
              playKioskCoin(settings.hardware.soundEnabled);
              onOpenKiosk();
            }}
          >
            <Icon name="coin" size={16} />
            เติมบุญ
          </button>
          <button
            type="button"
            class={`tb-btn tb-btn--sm ${holdingPray || state.isPrayingNow ? 'tb-btn--gold is-down' : ''}`}
            title="กดค้างไว้เพื่อพนมมือ ได้บุญทุกวินาที"
            onPointerDown={() => setHoldingPray(true)}
            onPointerUp={() => setHoldingPray(false)}
            onPointerLeave={() => setHoldingPray(false)}
            onPointerCancel={() => setHoldingPray(false)}
          >
            <Icon name="pray" size={16} />
            กดค้าง
          </button>
          {cameraAvailable && (
            <button
              type="button"
              class={`tb-btn tb-btn--sm tb-btn--icon ${settings.ui.showCamera ? 'tb-btn--ink' : ''}`}
              title={settings.ui.showCamera ? 'ซ่อนกระจกกล้อง' : 'เปิดกระจกกล้อง'}
              onClick={() => patchUi({ showCamera: !settings.ui.showCamera })}
            >
              <Icon name="camera" size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
