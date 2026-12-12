import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS } from './defaults';
import { DEFAULT_SIN_WORDS, SIN_WORDS_VERSION } from './sinWords';
import { DialogueEventType, FaithState, SectType, SettingsConfig } from './types';

export const STATE_KEY = 'termboon_faith_state_v1';
export const SETTINGS_KEY = 'termboon_settings_v1';

export interface StoreSnapshot {
  state: FaithState;
  settings: SettingsConfig;
}

function mergeState(raw?: Partial<FaithState>): FaithState {
  return {
    ...DEFAULT_FAITH_STATE,
    ...(raw || {})
  };
}

// เครื่องที่เคยบันทึกรายการคำบาปไว้ ให้รวมคำตั้งต้นชุดใหม่เข้าไปด้วย โดยไม่ลบคำที่ผู้ใช้เพิ่มเอง
function mergeSinWords(raw?: Partial<SettingsConfig>): Pick<SettingsConfig, 'sinWords' | 'sinWordsVersion'> {
  const saved = raw?.sinWords;
  if (!saved) return { sinWords: DEFAULT_SIN_WORDS, sinWordsVersion: SIN_WORDS_VERSION };
  if ((raw?.sinWordsVersion || 0) >= SIN_WORDS_VERSION) {
    return { sinWords: saved, sinWordsVersion: raw?.sinWordsVersion };
  }
  const seen = new Set(saved.map((w) => w.trim().toLowerCase()));
  const added = DEFAULT_SIN_WORDS.filter((w) => !seen.has(w.trim().toLowerCase()));
  return { sinWords: [...saved, ...added], sinWordsVersion: SIN_WORDS_VERSION };
}

function mergeSettings(raw?: Partial<SettingsConfig>): SettingsConfig {
  return {
    ...DEFAULT_SETTINGS,
    ...(raw || {}),
    ...mergeSinWords(raw),
    economy: {
      ...DEFAULT_SETTINGS.economy,
      ...(raw?.economy || {})
    },
    hardware: {
      ...DEFAULT_SETTINGS.hardware,
      ...(raw?.hardware || {})
    },
    ui: {
      ...DEFAULT_SETTINGS.ui,
      ...(raw?.ui || {})
    },
    eventDialogues: {
      buddhism: {
        ...DEFAULT_SETTINGS.eventDialogues.buddhism,
        ...(raw?.eventDialogues?.buddhism || {})
      },
      christianity: {
        ...DEFAULT_SETTINGS.eventDialogues.christianity,
        ...(raw?.eventDialogues?.christianity || {})
      },
      agi_cult: {
        ...DEFAULT_SETTINGS.eventDialogues.agi_cult,
        ...(raw?.eventDialogues?.agi_cult || {})
      }
    },
    // ค่าที่บันทึกไว้ก่อนเวอร์ชัน 3 มีบทสวดแค่ 3 บท ให้ใช้ชุดใหม่แทน
    mantras:
      (raw?.sinWordsVersion || 0) < 3
        ? DEFAULT_SETTINGS.mantras
        : { ...DEFAULT_SETTINGS.mantras, ...(raw?.mantras || {}) },
    karaokeChants: {
      ...DEFAULT_SETTINGS.karaokeChants,
      ...(raw?.karaokeChants || {})
    },
    customImages: {
      ...DEFAULT_SETTINGS.customImages,
      ...(raw?.customImages || {})
    }
  };
}

export async function getStore(): Promise<StoreSnapshot> {
  const res = await chrome.storage.local.get([STATE_KEY, SETTINGS_KEY]);
  return {
    state: mergeState(res[STATE_KEY]),
    settings: mergeSettings(res[SETTINGS_KEY])
  };
}

export function subscribeStore(listener: (snapshot: StoreSnapshot) => void): () => void {
  let currentSnapshot: StoreSnapshot = {
    state: DEFAULT_FAITH_STATE,
    settings: DEFAULT_SETTINGS
  };

  getStore()
    .then((snap) => {
      currentSnapshot = snap;
      listener(snap);
    })
    .catch(() => {});

  const onChanged = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
    if (areaName !== 'local') return;
    let updated = false;
    if (changes[STATE_KEY]) {
      currentSnapshot = {
        ...currentSnapshot,
        state: mergeState(changes[STATE_KEY].newValue)
      };
      updated = true;
    }
    if (changes[SETTINGS_KEY]) {
      currentSnapshot = {
        ...currentSnapshot,
        settings: mergeSettings(changes[SETTINGS_KEY].newValue)
      };
      updated = true;
    }
    if (updated) {
      listener(currentSnapshot);
    }
  };

  chrome.storage.onChanged.addListener(onChanged);
  return () => chrome.storage.onChanged.removeListener(onChanged);
}

// คิวป้องกันการเขียนทับกันในโปรเซสเดียว
let localWriteQueue: Promise<unknown> = Promise.resolve();

function enqueueLocalStateUpdate(mutator: (prev: FaithState) => FaithState): Promise<FaithState> {
  const next = localWriteQueue.then(async () => {
    const res = await chrome.storage.local.get([STATE_KEY]);
    const prev = mergeState(res[STATE_KEY]);
    const updated = mutator(prev);
    await chrome.storage.local.set({ [STATE_KEY]: updated });
    return updated;
  });
  localWriteQueue = next.catch(() => {});
  return next;
}

export async function patchState(patch: Partial<FaithState>): Promise<FaithState> {
  try {
    const resp = await chrome.runtime.sendMessage({
      type: 'TERMBOON_PATCH_STATE',
      patch
    });
    if (resp && resp.ok && resp.state) {
      return resp.state as FaithState;
    }
  } catch {
    // Fallback กรณีเรียกจากภายใน Service Worker เอง หรือ worker กำลังปลุก
  }
  return enqueueLocalStateUpdate((prev) => ({ ...prev, ...patch }));
}

export async function adjustFaith(delta: number, extraPatch?: Partial<FaithState>): Promise<FaithState> {
  try {
    const resp = await chrome.runtime.sendMessage({
      type: 'TERMBOON_ADJUST_FAITH',
      delta,
      extraPatch
    });
    if (resp && resp.ok && resp.state) {
      return resp.state as FaithState;
    }
  } catch {
    // Fallback
  }
  return enqueueLocalStateUpdate((prev) => {
    const nextFaith = Math.max(0, Math.round((prev.faith + delta) * 100) / 100);
    return {
      ...prev,
      ...(extraPatch || {}),
      faith: nextFaith
    };
  });
}

export async function triggerBanner(
  text: string,
  eventType: DialogueEventType,
  sect: SectType
): Promise<FaithState> {
  return patchState({
    activeBanner: {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text,
      eventType,
      sect
    }
  });
}

export async function patchSettings(patch: Partial<SettingsConfig>): Promise<SettingsConfig> {
  const res = await chrome.storage.local.get([SETTINGS_KEY]);
  const prev = mergeSettings(res[SETTINGS_KEY]);
  const updated = mergeSettings({
    ...prev,
    ...patch,
    economy: {
      ...prev.economy,
      ...(patch.economy || {})
    },
    hardware: {
      ...prev.hardware,
      ...(patch.hardware || {})
    },
    ui: {
      ...prev.ui,
      ...(patch.ui || {})
    }
  });
  await chrome.storage.local.set({ [SETTINGS_KEY]: updated });
  return updated;
}

export async function resetAllSettingsToDefault(): Promise<SettingsConfig> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: DEFAULT_SETTINGS });
  return DEFAULT_SETTINGS;
}

export async function resetDemoState(keepSect: SectType | null = null): Promise<FaithState> {
  const reset: FaithState = {
    ...DEFAULT_FAITH_STATE,
    sect: keepSect,
    faith: 0,
    promptCount: 0,
    demoLockPrompt2: true,
    prompt2TrialCleared: false,
    prompt2TrialActive: false,
    sinRemaining: 0,
    kioskLocked: false,
    aiIsStreaming: false,
    sinPardonedOnce: false,
    activeBanner: null
  };
  await chrome.storage.local.set({ [STATE_KEY]: reset });
  return reset;
}

/** แก้เฉพาะค่าหน้าตาบนหน้าแชท (ป้าย / กล้อง) */
export async function patchUi(patch: Partial<SettingsConfig['ui']>): Promise<SettingsConfig> {
  const res = await chrome.storage.local.get([SETTINGS_KEY]);
  const prev = mergeSettings(res[SETTINGS_KEY]);
  return patchSettings({ ui: { ...prev.ui, ...patch } });
}

/** แก้เฉพาะค่าอุปกรณ์ (กล้อง / ไมค์ / เสียง) */
export async function patchHardware(patch: Partial<SettingsConfig['hardware']>): Promise<SettingsConfig> {
  const res = await chrome.storage.local.get([SETTINGS_KEY]);
  const prev = mergeSettings(res[SETTINGS_KEY]);
  return patchSettings({ hardware: { ...prev.hardware, ...patch } });
}
