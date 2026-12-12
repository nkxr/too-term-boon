import { createChatGPTAdapter } from './chatgpt';
import { createClaudeAdapter } from './claude';
import { createGeminiAdapter } from './gemini';
import { debugLog, GateDecision, SiteAdapter } from './types';

export function resolveSiteAdapter(hostname = window.location.hostname): SiteAdapter | null {
  if (hostname.includes('chatgpt.com') || hostname.includes('openai.com')) {
    return createChatGPTAdapter();
  }
  if (hostname.includes('claude.ai')) {
    return createClaudeAdapter();
  }
  if (hostname.includes('gemini.google.com')) {
    return createGeminiAdapter();
  }
  return null;
}

export interface InterceptorCallbacks {
  evaluateSendGate: (promptText: string) => GateDecision;
  onBlockedSend: (decision: GateDecision, promptText: string) => void;
  onAllowedSend: (promptText: string) => void;
}

function isEventInsideTermBoonOverlay(e: Event): boolean {
  const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (const node of path) {
    if (node instanceof HTMLElement && node.id === 'termboon-overlay-host') {
      return true;
    }
  }
  return false;
}

/**
 * ติดตั้งตัวดัก Event ในโหมด Capture Phase (capture = true)
 * เพื่อบล็อกการส่งก่อนที่ ProseMirror / Quill จะล้างข้อความในช่องพิมพ์!
 */
export function installCaptureSendInterceptor(
  adapter: SiteAdapter,
  callbacks: InterceptorCallbacks
): () => void {
  let lastBlockedFeedbackAt = 0;
  let lastAllowedAt = 0;

  const triggerBlockFeedbackOnce = (decision: GateDecision, promptText: string) => {
    const now = Date.now();
    if (now - lastBlockedFeedbackAt < 350) return;
    lastBlockedFeedbackAt = now;
    callbacks.onBlockedSend(decision, promptText);
  };

  const triggerAllowedOnce = (promptText: string) => {
    const now = Date.now();
    if (now - lastAllowedAt < 450) return;
    lastAllowedAt = now;
    adapter.notifyPromptJustSent();
    callbacks.onAllowedSend(promptText);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (isEventInsideTermBoonOverlay(e)) return;
    if (e.key !== 'Enter') return;
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;

    const editor = adapter.getEditorElement();
    if (!editor) return;
    const targetNode = e.target as Node | null;
    if (targetNode && !editor.contains(targetNode) && targetNode !== editor) {
      return;
    }

    // ถ้า AI กำลังตอบอยู่ ไม่บล็อกและไม่นับซ้ำ
    if (adapter.isStreaming()) return;

    const promptText = adapter.getPromptText();
    if (!promptText) return;

    const decision = callbacks.evaluateSendGate(promptText);
    debugLog(adapter.name, 'ตรวจจับกด Enter ส่งข้อความ:', { promptText, decision });

    if (decision.block) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      triggerBlockFeedbackOnce(decision, promptText);
      return;
    }

    triggerAllowedOnce(promptText);
  };

  const onPointerOrMouseDown = (e: Event) => {
    if (isEventInsideTermBoonOverlay(e)) return;
    if (adapter.isStopButtonTarget(e.target)) return;
    if (!adapter.isSendButtonTarget(e.target)) return;
    if (adapter.isStreaming()) return;

    const promptText = adapter.getPromptText();
    if (!promptText) return;

    const decision = callbacks.evaluateSendGate(promptText);
    if (decision.block) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      triggerBlockFeedbackOnce(decision, promptText);
    }
  };

  const onClick = (e: MouseEvent) => {
    if (isEventInsideTermBoonOverlay(e)) return;
    if (adapter.isStopButtonTarget(e.target)) return;
    if (!adapter.isSendButtonTarget(e.target)) return;
    if (adapter.isStreaming()) return;

    const promptText = adapter.getPromptText();
    if (!promptText) return;

    const decision = callbacks.evaluateSendGate(promptText);
    debugLog(adapter.name, 'ตรวจจับคลิกปุ่ม Send:', { promptText, decision });

    if (decision.block) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      triggerBlockFeedbackOnce(decision, promptText);
      return;
    }

    triggerAllowedOnce(promptText);
  };

  const onSubmit = (e: SubmitEvent) => {
    if (isEventInsideTermBoonOverlay(e)) return;
    if (adapter.isStreaming()) return;

    const promptText = adapter.getPromptText();
    if (!promptText) return;

    const decision = callbacks.evaluateSendGate(promptText);
    if (decision.block) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      triggerBlockFeedbackOnce(decision, promptText);
      return;
    }

    triggerAllowedOnce(promptText);
  };

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('pointerdown', onPointerOrMouseDown, true);
  window.addEventListener('mousedown', onPointerOrMouseDown, true);
  window.addEventListener('click', onClick, true);
  window.addEventListener('submit', onSubmit, true);

  return () => {
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('pointerdown', onPointerOrMouseDown, true);
    window.removeEventListener('mousedown', onPointerOrMouseDown, true);
    window.removeEventListener('click', onClick, true);
    window.removeEventListener('submit', onSubmit, true);
  };
}
