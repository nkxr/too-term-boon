import {
  debugLog,
  extractElementText,
  isVisibleElement,
  queryFirstVisible,
  SiteAdapter,
  StreamingMutationTracker
} from './types';

const EDITOR_SELECTORS = [
  'rich-textarea .ql-editor[contenteditable="true"]',
  'rich-textarea div[contenteditable="true"]',
  'div[contenteditable="true"][role="textbox"]',
  'textarea[aria-label*="prompt" i]',
  'div[contenteditable="true"][aria-label*="prompt" i]',
  'div[contenteditable="true"][aria-label*="พรอมต์" i]'
];

const SEND_BUTTON_SELECTORS = [
  'button.send-button:not(.stop)',
  'button[aria-label*="Send message" i]',
  'button[aria-label*="ส่งข้อความ" i]',
  '.send-button-container button:not(.stop)'
];

const STOP_BUTTON_SELECTORS = [
  'button[aria-label*="Stop response" i]',
  'button[aria-label*="Stop generating" i]',
  'button[aria-label*="หยุดการตอบ" i]',
  'button[aria-label*="หยุดสร้าง" i]',
  '.send-button-container button.stop',
  'button.send-button.stop'
];

export function createGeminiAdapter(): SiteAdapter {
  const tracker = new StreamingMutationTracker(
    'message-content, model-response, .model-response-text'
  );

  const findStopButton = (): HTMLButtonElement | null => {
    const direct = queryFirstVisible(STOP_BUTTON_SELECTORS);
    if (direct instanceof HTMLButtonElement && !direct.disabled) {
      return direct;
    }
    // ตรวจปุ่มที่มีไอคอน stop ในกรอบปุ่มส่งของ Gemini
    const stopIcon = document.querySelector(
      '.send-button-container mat-icon[data-mat-icon-name*="stop"], button mat-icon[fonticon="stop"]'
    );
    const parentBtn = stopIcon?.closest('button');
    if (parentBtn instanceof HTMLButtonElement && isVisibleElement(parentBtn) && !parentBtn.disabled) {
      return parentBtn;
    }
    return null;
  };

  return {
    name: 'gemini',

    getEditorElement(): HTMLElement | null {
      return queryFirstVisible(EDITOR_SELECTORS);
    },

    getPromptText(): string {
      return extractElementText(this.getEditorElement());
    },

    isStopButtonTarget(target: EventTarget | null): boolean {
      if (!(target instanceof Element)) return false;
      if (STOP_BUTTON_SELECTORS.some((sel) => Boolean(target.closest(sel)))) {
        return true;
      }
      const btn = target.closest('button');
      if (btn && btn.querySelector('mat-icon[data-mat-icon-name*="stop"], mat-icon[fonticon="stop"]')) {
        return true;
      }
      return false;
    },

    isSendButtonTarget(target: EventTarget | null): boolean {
      if (!(target instanceof Element)) return false;
      if (this.isStopButtonTarget(target)) return false;
      return SEND_BUTTON_SELECTORS.some((sel) => {
        const btn = target.closest(sel);
        return Boolean(btn && isVisibleElement(btn));
      });
    },

    isStreaming(): boolean {
      if (findStopButton()) return true;
      return tracker.isActivelyMutating();
    },

    clickStop(): boolean {
      const stopBtn = findStopButton();
      if (stopBtn) {
        debugLog('gemini', 'สั่งกดปุ่ม Stop อัตโนมัติ', stopBtn);
        tracker.markStopped();
        stopBtn.click();
        return true;
      }
      tracker.markStopped();
      return false;
    },

    notifyPromptJustSent(): void {
      tracker.markPromptSent();
    }
  };
}
