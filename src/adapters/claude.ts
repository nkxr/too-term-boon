import {
  debugLog,
  extractElementText,
  isVisibleElement,
  queryFirstVisible,
  SiteAdapter,
  StreamingMutationTracker
} from './types';

const EDITOR_SELECTORS = [
  'div.ProseMirror[contenteditable="true"]',
  'fieldset [contenteditable="true"]',
  '[aria-label*="Write your prompt" i][contenteditable="true"]',
  'div[contenteditable="true"][data-placeholder]',
  'main [contenteditable="true"]'
];

const SEND_BUTTON_SELECTORS = [
  'button[aria-label*="Send Message" i]',
  'button[aria-label="Send message"]',
  'button[aria-label*="Send" i][type="button"]',
  'fieldset button[aria-label*="ส่ง" i]'
];

const STOP_BUTTON_SELECTORS = [
  'button[aria-label*="Stop Response" i]',
  'button[aria-label*="Stop generating" i]',
  'button[aria-label="Stop"]'
];

export function createClaudeAdapter(): SiteAdapter {
  const tracker = new StreamingMutationTracker(
    '[data-is-streaming="true"], .font-claude-message, .font-claude-response'
  );

  const findStopButton = (): HTMLButtonElement | null => {
    const btn = queryFirstVisible(STOP_BUTTON_SELECTORS);
    if (btn instanceof HTMLButtonElement && !btn.disabled) {
      return btn;
    }
    return null;
  };

  return {
    name: 'claude',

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

      for (const sel of SEND_BUTTON_SELECTORS) {
        const matched = target.closest(sel);
        if (matched && isVisibleElement(matched)) {
          return true;
        }
      }

      // Fallback ตาม Playbook: ปุ่มที่มีไอคอนลูกศรส่งใน fieldset ที่ไม่ใช่ปุ่มแนบไฟล์/โมเดล
      const genericBtn = target.closest('fieldset button[type="button"]');
      if (genericBtn instanceof HTMLButtonElement && isVisibleElement(genericBtn)) {
        const label = (genericBtn.getAttribute('aria-label') || '').toLowerCase();
        if (
          label.includes('attach') ||
          label.includes('upload') ||
          label.includes('file') ||
          label.includes('model') ||
          label.includes('style') ||
          label.includes('menu') ||
          label.includes('voice') ||
          genericBtn.textContent?.trim()
        ) {
          return false;
        }
        if (label.includes('send')) return true;
      }

      return false;
    },

    isStreaming(): boolean {
      if (findStopButton()) return true;
      if (document.querySelector('[data-is-streaming="true"]')) return true;
      return tracker.isActivelyMutating();
    },

    clickStop(): boolean {
      const stopBtn = findStopButton();
      if (stopBtn) {
        debugLog('claude', 'สั่งกดปุ่ม Stop อัตโนมัติ', stopBtn);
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
