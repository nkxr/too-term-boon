import { useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

export function CameraBubbleFrame({ state, settings }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  if (!settings.hardware.enableCamera && !settings.hardware.enableMic) {
    return null;
  }
  if (settings.hardware.useSidePanelForCamera) {
    return null;
  }

  const meta = state.sect ? SECT_META[state.sect] : null;
  const cameraUrl = `${chrome.runtime.getURL('src/camera/camera.html')}?mode=bubble`;

  if (collapsed) {
    return (
      <button
        type="button"
        class="tb-cam-collapsed-pill"
        onClick={() => setCollapsed(false)}
        title="เปิดกระจกส่องศรัทธา (กล้องพนมมือ / สแกนน้ำแดง / ไมค์สวดมนต์)"
      >
        📷 เปิดกระจกศรัทธา
      </button>
    );
  }

  return (
    <div
      class={`tb-cam-bubble-wrap ${state.isPrayingNow ? 'praying' : ''}`}
      style={{ '--sect-accent': meta?.accentColor || '#f59e0b' } as Record<string, string>}
    >
      <div class="tb-cam-controls">
        <button
          type="button"
          class="tb-cam-mini-btn"
          title="เปิดในแถบด้านข้าง Chrome Side Panel"
          onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SIDE_PANEL' })}
        >
          ◫
        </button>
        <button
          type="button"
          class="tb-cam-mini-btn"
          title="ย่อกระจกกล้อง"
          onClick={() => setCollapsed(true)}
        >
          —
        </button>
      </div>
      <iframe
        src={cameraUrl}
        allow="camera; microphone"
        class="tb-cam-iframe"
        title="กระจกส่องศรัทธา ตู้เติมบุญ AI"
      />
    </div>
  );
}
