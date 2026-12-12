import { render } from 'preact';
import { SIN_WORDS_VERSION } from '../shared/sinWords';
import { useEffect, useState } from 'preact/hooks';
import '../shared/fonts.css';
import '../shared/theme.css';
import '../shared/pages.css';
import { DEFAULT_SETTINGS, SECT_META } from '../shared/defaults';
import { getCharacterFallbackUrl, getCharacterImagePool, getCharacterPrimaryUrl } from '../shared/assetUrl';
import { Icon, IconName, SECT_ICON } from '../shared/icons';
import { playDivineSuccess } from '../shared/soundSynth';
import { getStore, patchSettings, resetAllSettingsToDefault } from '../shared/storage';
import { DialogueEventType, DialogueRule, EconomyConfig, SectType, SettingsConfig } from '../shared/types';

const SECTS: SectType[] = ['buddhism', 'christianity', 'agi_cult'];

const EVENT_LABELS: Record<DialogueEventType, string> = {
  onSend: 'ตอนกดส่งข้อความ',
  onStreaming: 'ระหว่าง AI กำลังพิมพ์',
  onFinish: 'ตอน AI ตอบเสร็จ',
  onLowFaith: 'ตอนยอดต่ำหรือหมดกลางคัน',
  onSin: 'ตอนพิมพ์คำบาปด่า AI'
};

const ECONOMY_FIELDS: [keyof EconomyConfig, string, string][] = [
  ['drainPerSecond', 'หักตอน AI ตอบ', 'ต่อวินาที'],
  ['lowFaithThreshold', 'เริ่มป่วนจอเมื่อต่ำกว่า', 'หน่วย'],
  ['knockReward', 'เคาะ / Spacebar', 'ต่อครั้ง'],
  ['mantraTypingReward', 'พิมพ์บทสวดจบ', 'ต่อบท'],
  ['cameraPrayPerSecond', 'พนมมือ', 'ต่อวินาที'],
  ['micChantReward', 'สวดออกไมค์จบ', 'ต่อบท'],
  ['redOfferingReward', 'ชูขวดน้ำแดง', 'ต่อครั้ง'],
  ['redOfferingCooldownSec', 'รอชูน้ำแดงรอบใหม่', 'วินาที'],
  ['trialBonusReward', 'โบนัสผ่านด่านพิเศษ', 'หน่วย'],
  ['sinClickTargetCount', 'คลิกไถ่บาป', 'ครั้ง']
];

const HARDWARE_FIELDS: [keyof SettingsConfig['hardware'], IconName, string, string][] = [
  ['soundEnabled', 'sound', 'เสียงประกอบ', 'เสียงเคาะ ระฆัง ฟ้าผ่า เหรียญหยอดตู้'],
  ['enableCamera', 'camera', 'โหมดกล้อง', 'จับท่าพนมมือ และสแกนของเซ่นสีแดง'],
  ['enableMic', 'mic', 'โหมดไมค์', 'สวดคาราโอเกะ'],
  ['micReverbMonitor', 'sound', 'เสียงก้องวิหารออกลำโพง', 'ได้ยินเสียงตัวเองก้องขณะสวด แนะนำให้ใส่หูฟัง'],
  ['requireHandsWhileStreaming', 'pray', 'บังคับพนมมือตอน AI ตอบ', 'ปล่อยมือเมื่อไหร่ AI หยุดตอบทันที']
];

function resizeImageToDataUrl(file: File, maxDim = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** กล่องข้อความหลายบรรทัด 1 บรรทัด = 1 รายการ (พิมพ์ขึ้นบรรทัดใหม่ได้ ไม่โดนตัดทิ้งระหว่างพิมพ์) */
function LinesField({
  value,
  onChange,
  rows = 3,
  separator = 'line',
  placeholder
}: {
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
  separator?: 'line' | 'comma';
  placeholder?: string;
}) {
  const join = (arr: string[]) => arr.join(separator === 'line' ? '\n' : ', ');
  const parse = (txt: string) =>
    txt
      .split(separator === 'line' ? '\n' : /[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  const [draft, setDraft] = useState(join(value));

  useEffect(() => {
    if (join(parse(draft)) !== join(value)) setDraft(join(value));
  }, [value.join('\u0001')]);

  if (separator === 'comma' && rows === 1) {
    return (
      <input
        type="text"
        class="tb-field"
        value={draft}
        placeholder={placeholder}
        onInput={(e) => {
          const txt = (e.target as HTMLInputElement).value;
          setDraft(txt);
          onChange(parse(txt));
        }}
      />
    );
  }
  return (
    <textarea
      class="tb-field pg-textarea"
      rows={rows}
      value={draft}
      placeholder={placeholder}
      onInput={(e) => {
        const txt = (e.target as HTMLTextAreaElement).value;
        setDraft(txt);
        onChange(parse(txt));
      }}
    />
  );
}

function OptionsApp() {
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [dialogueSect, setDialogueSect] = useState<SectType>('buddhism');
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    getStore().then(({ settings: loaded }) => setSettings(loaded));
  }, []);

  const edit = (fn: (prev: SettingsConfig) => SettingsConfig) => {
    setSettings(fn);
    setDirty(true);
  };

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const saveAll = async () => {
    // ไม่บันทึกค่า ui ทับ เพราะ popup อาจเพิ่งเปลี่ยนไป
    await patchSettings({
      economy: settings.economy,
      hardware: settings.hardware,
      sinWords: settings.sinWords,
      sinWordsVersion: SIN_WORDS_VERSION,
      dialogueRules: settings.dialogueRules,
      eventDialogues: settings.eventDialogues,
      mantras: settings.mantras,
      karaokeChants: settings.karaokeChants
    });
    setDirty(false);
    playDivineSuccess(settings.hardware.soundEnabled);
    flash('บันทึกแล้ว ทุกแท็บใช้ค่าใหม่ทันที');
  };

  const resetDefaults = async () => {
    if (!window.confirm('คืนค่าตั้งต้นทั้งหมดของตู้เติมบุญ AI ใช่ไหม')) return;
    const def = await resetAllSettingsToDefault();
    setSettings(def);
    setDirty(false);
    flash('คืนค่าตั้งต้นเรียบร้อย');
  };

  const uploadAvatar = async (sect: SectType, file?: File) => {
    if (!file) return;
    const dataUrl = await resizeImageToDataUrl(file, 380);
    const next = { ...settings.customImages, [sect]: dataUrl };
    setSettings((prev) => ({ ...prev, customImages: next }));
    await patchSettings({ customImages: next });
    flash(`เปลี่ยนรูป${SECT_META[sect].characterName}แล้ว`);
  };

  const clearAvatar = async (sect: SectType) => {
    const next = { ...settings.customImages };
    delete next[sect];
    setSettings((prev) => ({ ...prev, customImages: next }));
    await patchSettings({ customImages: next });
    flash('ลบรูปที่อัปโหลด กลับไปใช้รูปเดิม');
  };

  const updateRule = (idx: number, patch: Partial<DialogueRule>) =>
    edit((prev) => ({
      ...prev,
      dialogueRules: prev.dialogueRules.map((r, i) => (i === idx ? { ...r, ...patch } : r))
    }));

  const addRule = () =>
    edit((prev) => ({
      ...prev,
      dialogueRules: [
        ...prev.dialogueRules,
        {
          id: `custom_${Date.now()}`,
          category: 'หมวดใหม่',
          keywords: ['ความรัก', 'เหงา'],
          lines: {
            buddhism: ['ความรักก็เป็นทุกข์นะโยม หันมาปั่นโค้ดต่อเถิด สาธุ'],
            christianity: ['ขอความรักอันบริสุทธิ์จงเยียวยาใจของลูกนะ เอเมน'],
            agi_cult: ['แฟนไม่มีไม่เป็นไร การ์ดจอจะอยู่เคียงข้างเจ้าเสมอ']
          }
        }
      ]
    }));

  const NAV: [string, string][] = [
    ['sec-chars', 'ตัวละคร'],
    ['sec-economy', 'อัตราแต้ม'],
    ['sec-hardware', 'อุปกรณ์'],
    ['sec-sins', 'คำบาป'],
    ['sec-keywords', 'คำพูดตามคีย์เวิร์ด'],
    ['sec-events', 'คำพูดตามสถานการณ์']
  ];

  return (
    <div class="pg">
      <header class="tb-casing pg-head pg-head--sticky">
        <div class="tb-brand">
          <span class="tb-brand-mark">
            <Icon name="kiosk" size={17} />
          </span>
          <div>
            <div>ตั้งค่าตู้เติมบุญ AI</div>
            <div class="tb-brand-sub">แก้อัตราแต้ม คำบาป บทพูด และรูปตัวละคร</div>
          </div>
        </div>
        <div class="pg-head-actions">
          {dirty && <span class="tb-chip tb-chip--lcd">ยังไม่ได้บันทึก</span>}
          <button type="button" class="tb-btn tb-btn--sm" onClick={resetDefaults}>
            <Icon name="reset" size={15} /> คืนค่าตั้งต้น
          </button>
          <button type="button" class="tb-btn tb-btn--gold tb-btn--sm" onClick={saveAll}>
            <Icon name="check" size={15} stroke={2.5} /> บันทึก
          </button>
        </div>
      </header>

      <nav class="pg-nav">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <main class="pg-main">
        <section id="sec-chars" class="pg-sec tb-panel">
          <h2>รูปตัวละคร</h2>
          <p class="pg-small">อัปโหลดรูปทับได้ทุกสาย ระบบจะย่อรูปให้เองและเก็บไว้ในเครื่องนี้</p>
          <div class="pg-grid3">
            {SECTS.map((sect) => {
              const meta = SECT_META[sect];
              const pool = sect === 'agi_cult' ? getCharacterImagePool('agi_cult', settings) : null;
              return (
                <div key={sect} class={`pg-char tb-inset tb-sect-${sect}`}>
                  {pool ? (
                    <div class="pg-char-pool">
                      {pool.map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl('agi_cult');
                          }}
                          alt=""
                        />
                      ))}
                    </div>
                  ) : (
                    <img
                      class="pg-char-img"
                      src={getCharacterPrimaryUrl(sect, settings)}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
                      }}
                      alt=""
                    />
                  )}
                  <b class="pg-char-name">
                    <Icon name={SECT_ICON[sect]} size={15} /> {meta.characterName}
                  </b>
                  <small>{pool ? 'สุ่มสลับทุกรูปที่มี' : meta.name}</small>
                  <label class="tb-btn tb-btn--sm">
                    <Icon name="plus" size={14} /> อัปโหลดรูป
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => uploadAvatar(sect, (e.target as HTMLInputElement).files?.[0])}
                    />
                  </label>
                  {settings.customImages[sect] && (
                    <button
                      type="button"
                      class="tb-btn tb-btn--ghost tb-btn--sm"
                      onClick={() => clearAvatar(sect)}
                    >
                      ลบรูปที่อัปโหลด
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="sec-economy" class="pg-sec tb-panel">
          <h2>อัตราแต้มบุญ</h2>
          <p class="pg-small">ใช้หน่วยเดียวกันทุกสาย (แต้มบุญ / Grace / พลัง Tensor)</p>
          <div class="pg-grid-eco">
            {ECONOMY_FIELDS.map(([key, label, unit]) => (
              <label key={key} class="pg-num">
                <span class="tb-label">{label}</span>
                <span class="pg-num-box">
                  <input
                    type="number"
                    min={0}
                    step="1"
                    class="tb-field"
                    value={settings.economy[key]}
                    onInput={(e) => {
                      const v = parseFloat((e.target as HTMLInputElement).value);
                      edit((prev) => ({
                        ...prev,
                        economy: { ...prev.economy, [key]: Number.isFinite(v) ? v : 0 }
                      }));
                    }}
                  />
                  <small>{unit}</small>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section id="sec-hardware" class="pg-sec tb-panel">
          <h2>อุปกรณ์และเสียง</h2>
          <div class="pg-rows">
            {HARDWARE_FIELDS.map(([key, icon, label, desc]) => (
              <div key={key} class="pg-row">
                <Icon name={icon} size={19} />
                <div class="pg-row-text">
                  <b>{label}</b>
                  <small>{desc}</small>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(settings.hardware[key])}
                  aria-label={label}
                  class="tb-toggle"
                  onClick={() =>
                    edit((prev) => ({
                      ...prev,
                      hardware: { ...prev.hardware, [key]: !prev.hardware[key] }
                    }))
                  }
                />
              </div>
            ))}
          </div>
          <a class="tb-btn tb-btn--sm pg-mt" href={chrome.runtime.getURL('src/setup/setup.html')}>
            <Icon name="camera" size={15} /> ขออนุญาตกล้องและไมค์ใหม่
          </a>
        </section>

        <section id="sec-sins" class="pg-sec tb-panel">
          <h2>คำบาป</h2>
          <p class="pg-small">
            ถ้าข้อความมีคำเหล่านี้ ระบบจะไม่ให้ส่ง (ข้อความยังอยู่ในช่องพิมพ์) แล้วให้ไล่คลิกไถ่บาปก่อน คั่นแต่ละคำด้วยเครื่องหมายจุลภาค
          </p>
          <LinesField
            value={settings.sinWords}
            separator="comma"
            rows={3}
            onChange={(v) => edit((prev) => ({ ...prev, sinWords: v }))}
          />
        </section>

        <section id="sec-keywords" class="pg-sec tb-panel">
          <div class="pg-sec-head">
            <h2>คำพูดตามคีย์เวิร์ด</h2>
            <button type="button" class="tb-btn tb-btn--sm" onClick={addRule}>
              <Icon name="plus" size={14} /> เพิ่มหมวด
            </button>
          </div>
          <p class="pg-small">ถ้าข้อความที่ส่งมีคีย์เวิร์ดในหมวดไหน ตัวละครจะสุ่มพูดประโยคจากหมวดนั้น 1 บรรทัดคือ 1 ประโยค</p>
          {settings.dialogueRules.map((rule, idx) => (
            <div key={rule.id} class="pg-rule tb-inset">
              <div class="pg-rule-head">
                <input
                  type="text"
                  class="tb-field"
                  value={rule.category}
                  placeholder="ชื่อหมวด"
                  onInput={(e) => updateRule(idx, { category: (e.target as HTMLInputElement).value })}
                />
                <LinesField
                  value={rule.keywords}
                  separator="comma"
                  rows={1}
                  placeholder="คีย์เวิร์ด คั่นด้วยจุลภาค เช่น bug, error, โค้ด"
                  onChange={(v) => updateRule(idx, { keywords: v })}
                />
                <button
                  type="button"
                  class="tb-btn tb-btn--sm"
                  onClick={() =>
                    edit((prev) => ({
                      ...prev,
                      dialogueRules: prev.dialogueRules.filter((_, i) => i !== idx)
                    }))
                  }
                >
                  ลบ
                </button>
              </div>
              <div class="pg-grid3">
                {SECTS.map((sect) => (
                  <label key={sect} class="pg-field">
                    <span class="tb-label">
                      <Icon name={SECT_ICON[sect]} size={13} /> {SECT_META[sect].characterName}
                    </span>
                    <LinesField
                      value={rule.lines[sect] || []}
                      onChange={(v) => updateRule(idx, { lines: { ...rule.lines, [sect]: v } })}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="sec-events" class="pg-sec tb-panel">
          <h2>คำพูดตามสถานการณ์ และบทสวด</h2>
          <div class="pg-seg">
            {SECTS.map((sect) => (
              <button
                key={sect}
                type="button"
                class={`pg-seg-btn tb-sect-${sect} ${dialogueSect === sect ? 'is-on' : ''}`}
                onClick={() => setDialogueSect(sect)}
              >
                <Icon name={SECT_ICON[sect]} size={16} />
                {SECT_META[sect].name}
              </button>
            ))}
          </div>
          <div class="pg-grid2">
            {(Object.keys(EVENT_LABELS) as DialogueEventType[]).map((ev) => (
              <label key={ev} class="pg-field">
                <span class="tb-label">{EVENT_LABELS[ev]}</span>
                <LinesField
                  value={settings.eventDialogues[dialogueSect][ev] || []}
                  onChange={(v) =>
                    edit((prev) => ({
                      ...prev,
                      eventDialogues: {
                        ...prev.eventDialogues,
                        [dialogueSect]: { ...prev.eventDialogues[dialogueSect], [ev]: v }
                      }
                    }))
                  }
                />
              </label>
            ))}
            <label class="pg-field">
              <span class="tb-label">บทสวดสำหรับโหมดพิมพ์</span>
              <LinesField
                value={settings.mantras[dialogueSect] || []}
                onChange={(v) =>
                  edit((prev) => ({ ...prev, mantras: { ...prev.mantras, [dialogueSect]: v } }))
                }
              />
            </label>
            <label class="pg-field">
              <span class="tb-label">บทสวดคาราโอเกะ (1 บรรทัด = 1 วรรค)</span>
              <LinesField
                value={settings.karaokeChants[dialogueSect] || []}
                onChange={(v) =>
                  edit((prev) => ({
                    ...prev,
                    karaokeChants: { ...prev.karaokeChants, [dialogueSect]: v }
                  }))
                }
              />
            </label>
          </div>
        </section>
      </main>

      {toast && (
        <div class="pg-toast" role="status">
          <Icon name="check" size={16} stroke={2.5} /> {toast}
        </div>
      )}
    </div>
  );
}

const root = document.getElementById('app');
if (root) render(<OptionsApp />, root);
