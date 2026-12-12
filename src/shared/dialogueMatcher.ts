import { SIN_SAFE_WORDS } from './sinWords';
import { DialogueEventType, SectType, SettingsConfig } from './types';

function pickRandom<T>(items: T[]): T | undefined {
  if (!items || items.length === 0) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * บังคับให้คำพูดตัวละครไม่เกิน 4 ประโยคสั้นๆ ตามกฎเหล็ก
 */
export function clampToFourSentences(text: string): string {
  const cleaned = text.trim();
  if (!cleaned) return '';
  const parts = cleaned
    .split(/(?<=[.!?।…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 4) {
    return parts.join(' ');
  }
  return parts.slice(0, 4).join(' ');
}

export function matchCharacterDialogue(
  promptText: string,
  sect: SectType,
  eventType: DialogueEventType,
  settings: SettingsConfig
): string {
  const normalized = promptText.toLowerCase().trim();

  if (eventType === 'onSend' && normalized.length > 0) {
    for (const rule of settings.dialogueRules) {
      const matched = rule.keywords.some((kw) => {
        const cleanKw = kw.toLowerCase().trim();
        return cleanKw.length > 0 && normalized.includes(cleanKw);
      });
      if (matched) {
        const candidate = pickRandom(rule.lines[sect] || []);
        if (candidate) {
          return clampToFourSentences(candidate);
        }
      }
    }
  }

  const fallbackPool = settings.eventDialogues?.[sect]?.[eventType] || [];
  const chosen = pickRandom(fallbackPool) || 'สาธุ... พลังศรัทธากำลังทำงาน!';
  return clampToFourSentences(chosen);
}

/**
 * ตรวจหาคำบ่นหรือคำด่า AI ในข้อความที่กำลังจะส่ง
 */
export function findSinWord(promptText: string, sinWords: string[]): string | null {
  let normalized = promptText.toLowerCase().trim();
  if (!normalized) return null;

  // ตัดคำปกติที่มีคำบาปซ่อนอยู่ออกก่อน เช่น "ความหมาย" ไม่ให้นับเป็น "หมา"
  for (const safe of SIN_SAFE_WORDS) {
    normalized = normalized.split(safe).join(' ');
  }

  for (const rawWord of sinWords) {
    const word = rawWord.toLowerCase().trim();
    if (!word) continue;
    // คำภาษาอังกฤษให้เช็กขอบเขตคำ ไม่ให้ชนคำทั่วไป เช่น "ass" ใน "class"
    if (/^[a-z0-9 ]+$/i.test(word)) {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s+');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (regex.test(normalized)) {
        return rawWord.trim();
      }
    } else if (normalized.includes(word)) {
      return rawWord.trim();
    }
  }

  return null;
}
