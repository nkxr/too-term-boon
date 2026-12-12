export interface GateDecision {
  block: boolean;
  reason?: 'no_sect' | 'sin_active' | 'sin_word' | 'prompt2_trial' | 'no_faith';
  sinWord?: string;
}

export interface SiteAdapter {
  name: 'chatgpt' | 'claude' | 'gemini';
  getEditorElement(): HTMLElement | null;
  getPromptText(): string;
  isSendButtonTarget(target: EventTarget | null): boolean;
  isStopButtonTarget(target: EventTarget | null): boolean;
  isStreaming(): boolean;
  clickStop(): boolean;
  notifyPromptJustSent(): void;
}

export function isVisibleElement(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const style = window.getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
}

export function queryFirstVisible(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    try {
      const nodes = document.querySelectorAll(sel);
      for (const node of Array.from(nodes)) {
        if (isVisibleElement(node)) {
          return node;
        }
      }
    } catch {
      // ข้าม selector ที่ไม่รองรับในบางเบราว์เซอร์
    }
  }
  return null;
}

export function extractElementText(el: HTMLElement | null): string {
  if (!el) return '';
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
    return el.value.trim();
  }
  return (el.innerText || el.textContent || '').replace(/\u200B/g, '').trim();
}

export function debugLog(site: string, ...args: unknown[]): void {
  if (
    document.documentElement.hasAttribute('data-termboon-debug') ||
    localStorage.getItem('TERMBOON_DEBUG') === '1'
  ) {
    console.log(`[TermBoon:${site}]`, ...args);
  }
}

/**
 * ตัวช่วยตรวจจับการไหลของข้อความ (MutationObserver fallback)
 * ใช้เสริมกรณีเว็บเปลี่ยนชื่อปุ่ม Stop หน้างาน
 */
export class StreamingMutationTracker {
  private lastMutationAt = 0;
  private lastSentAt = 0;
  private mutationStreakStart = 0;
  private observer: MutationObserver | null = null;

  constructor(private containerSelector: string) {
    this.start();
  }

  private start(): void {
    if (typeof MutationObserver === 'undefined') return;
    this.observer = new MutationObserver((mutations) => {
      if (Date.now() - this.lastSentAt > 120_000) return;
      for (const m of mutations) {
        const targetEl =
          m.target instanceof HTMLElement ? m.target : m.target.parentElement;
        if (!targetEl) continue;
        if (targetEl.closest('#termboon-overlay-host')) continue;
        if (targetEl.matches?.(this.containerSelector) || targetEl.closest?.(this.containerSelector)) {
          const now = Date.now();
          if (now - this.lastMutationAt > 1200) {
            this.mutationStreakStart = now;
          }
          this.lastMutationAt = now;
          break;
        }
      }
    });

    const attach = () => {
      if (document.body && this.observer) {
        this.observer.observe(document.body, {
          childList: true,
          characterData: true,
          subtree: true
        });
      }
    };
    if (document.body) {
      attach();
    } else {
      window.addEventListener('DOMContentLoaded', attach, { once: true });
    }
  }

  markPromptSent(): void {
    this.lastSentAt = Date.now();
  }

  markStopped(): void {
    this.lastMutationAt = 0;
    this.mutationStreakStart = 0;
  }

  isActivelyMutating(): boolean {
    const now = Date.now();
    // ต้องมีการเปลี่ยนแปลงข้อความต่อเนื่องเกิน 300ms และเพิ่งอัปเดตไม่เกิน 900ms
    return (
      this.lastMutationAt > 0 &&
      now - this.lastMutationAt < 900 &&
      this.lastMutationAt - this.mutationStreakStart >= 300
    );
  }
}
