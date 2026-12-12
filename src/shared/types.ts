export type SectType = 'buddhism' | 'christianity' | 'agi_cult';

export type DialogueEventType = 'onSend' | 'onStreaming' | 'onFinish' | 'onLowFaith' | 'onSin';

export interface DialogueRule {
  id: string;
  category: string;
  keywords: string[];
  lines: Record<SectType, string[]>;
}

export interface EconomyConfig {
  initialFaith: number;
  drainPerSecond: number;
  lowFaithThreshold: number;
  knockReward: number;
  mantraTypingReward: number;
  cameraPrayPerSecond: number;
  micChantReward: number;
  redOfferingReward: number;
  redOfferingCooldownSec: number;
  trialBonusReward: number;
  sinClickTargetCount: number;
}

export interface HardwareConfig {
  setupCompleted: boolean;
  enableCamera: boolean;
  enableMic: boolean;
  useSidePanelForCamera: boolean;
  requireHandsWhileStreaming: boolean;
  soundEnabled: boolean;
  micReverbMonitor: boolean;
}

export interface UiConfig {
  /** แสดงป้ายตู้บุญบนหน้าแชท */
  showWidget: boolean;
  /** ย่อป้ายเหลือแค่ปุ่มกลม */
  widgetCollapsed: boolean;
  /** ตำแหน่งป้าย (ระยะจากขอบขวาและขอบล่างของจอ หน่วย px) */
  widgetOffset: { right: number; bottom: number } | null;
  /** แสดงกระจกกล้องบนหน้าแชท (เมื่อเปิดโหมดกล้องไว้) */
  showCamera: boolean;
}

export interface SettingsConfig {
  emergencyBypass: boolean;
  ui: UiConfig;
  economy: EconomyConfig;
  hardware: HardwareConfig;
  sinWords: string[];
  /** เวอร์ชันชุดคำบาปตั้งต้นที่รวมเข้าไปแล้ว */
  sinWordsVersion?: number;
  dialogueRules: DialogueRule[];
  eventDialogues: Record<SectType, Record<DialogueEventType, string[]>>;
  mantras: Record<SectType, string[]>;
  karaokeChants: Record<SectType, string[]>;
  customImages: Partial<Record<SectType | 'kiosk', string>>;
}

export interface ActiveBanner {
  id: number;
  text: string;
  eventType: DialogueEventType;
  sect: SectType;
}

export interface FaithState {
  sect: SectType | null;
  faith: number;
  promptCount: number;
  demoLockPrompt2: boolean;
  prompt2TrialCleared: boolean;
  prompt2TrialActive: boolean;
  sinRemaining: number;
  sinTotal: number;
  sinTriggerId: number;
  sinPardonedOnce: boolean;
  lastSinWordFound: string;
  kioskLocked: boolean;
  aiIsStreaming: boolean;
  lastPrayHeartbeat: number;
  isPrayingNow: boolean;
  lastRedOfferingAt: number;
  activeBanner: ActiveBanner | null;
}

export interface SectMetadata {
  id: SectType;
  name: string;
  shortName: string;
  templeName: string;
  unit: string;
  characterName: string;
  accentColor: string;
  knockLabel: string;
  knockSubLabel: string;
  sinTargetName: string;
  defaultAvatarAsset: string;
}
