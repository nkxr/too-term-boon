import {
  debugLog,
  extractElementText,
  isVisibleElement,
  queryFirstVisible,
  SiteAdapter,
  StreamingMutationTracker
} from './types';

const EDITOR_SELECTORS = [
  '#prompt-textarea',
  '[contenteditable="true"][id*="prompt"]',
  'main form [contenteditable="true"]',
  'main form textarea',
  'div.ProseMirror[contenteditable="true"]'
];

const SEND_BUTTON_SELECTORS = [
  'button[data-testid="send-button"]',
  'form button[aria-label*="Send" i]',
  'button[aria-label*="ส่งข้อความ" i]',
  'main form button[type="submit"]'
];

const STOP_BUTTON_SELECTORS = [
  'button[data-testid="stop-button"]',
  'button[aria-label*="Stop streaming" i]',
  'button[aria-label*="Stop generating" i]',
  'button[aria-label*="หยุดการสร้าง" i]',
  'button[aria-label*="หยุด" i][data-testid*="stop"]'
];

export function createChatGPTAdapter(): SiteAdapter {
  const tracker = new StreamingMutationTracker(
    '[data-message-author-role="assistant"], article'
  );

  const findStopButton = (): HTMLButtonElement | null => {
    const btn = queryFirstVisible(STOP_BUTTON_SELECTORS);
    if (btn instanceof HTMLButtonElement && !btn.disabled) {
      return btn;
    }
    return null;
  };

  return {
    name: 'chatgpt',

    getEditorElement(): HTMLElement | null {
      return queryFirstVisible(EDITOR_SELECTORS);
    },

    getPromptText(): string {
      return extractElementText(this.getEditorElement());
    },

    isStopButtonTarget(target: EventTarget | null): boolean {
      if (!(target instanceof Element)) return false;
      return STOP_BUTTON_SELECTORS.some((sel) => Boolean(target.closest(sel)));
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
      const stopBtn = findStopButton();
      if (stopBtn) return true;
      const streamingNode = document.querySelector('.result-streaming');
      if (streamingNode) return true;
      return tracker.isActivelyMutating();
    },

    clickStop(): boolean {
      const stopBtn = findStopButton();
      if (stopBtn) {
        debugLog('chatgpt', 'สั่งกดปุ่ม Stop อัตโนมัติ', stopBtn);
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
