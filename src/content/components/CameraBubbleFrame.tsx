import { Icon } from '../../shared/icons';
import { patchUi } from '../../shared/storage';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

/** กระจกกล้องวงกลม ขึ้นเฉพาะตอนตั้งค่าโหมดกล้องไว้และยังไม่ได้ซ่อน */
export function CameraBubbleFrame({ state, settings }: Props) {
  const hw = settings.hardware;
  if (!hw.setupCompleted || !hw.enableCamera || hw.useSidePanelForCamera) return null;
  if (!settings.ui.showCamera) return null;

  const cameraUrl = `${chrome.runtime.getURL('src/camera/camera.html')}?mode=bubble`;
  const sectClass = state.sect ? `tb-sect-${state.sect}` : '';

  return (
    <div class={`tb-cam ${sectClass} ${state.isPrayingNow ? 'is-praying' : ''}`}>
      <iframe src={cameraUrl} allow="camera; microphone" class="tb-cam-iframe" title="กระจกกล้อง ตู้เติมบุญ AI" />
      <div class="tb-cam-tools">
        <button
          type="button"
          class="tb-cam-tool"
          title="ย้ายไปเปิดในแถบด้านข้าง"
          onClick={() => chrome.runtime.sendMessage({ type: 'TERMBOON_OPEN_SIDE_PANEL' })}
        >
          <Icon name="panel" size={13} />
        </button>
        <button
          type="button"
          class="tb-cam-tool"
          title="ซ่อนกระจกกล้อง"
          onClick={() => patchUi({ showCamera: false })}
        >
          <Icon name="close" size={13} />
        </button>
      </div>
    </div>
  );
}
