import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_SETTINGS, SECT_META } from '../shared/defaults';
import {
  getCharacterFallbackUrl,
  getCharacterImagePool,
  getCharacterPrimaryUrl
} from '../shared/assetUrl';
import { playDivineSuccess } from '../shared/soundSynth';
import { getStore, patchSettings, resetAllSettingsToDefault } from '../shared/storage';
import {
  DialogueEventType,
  DialogueRule,
  EconomyConfig,
  SectType,
  SettingsConfig
} from '../shared/types';

const EVENT_LABELS: Record<DialogueEventType, string> = {
  onSend: 'ตอนกดส่งข้อความ (ทั่วไป)',
  onStreaming: 'ระหว่าง AI กำลังพิมพ์',
  onFinish: 'เมื่อ AI พิมพ์ตอบเสร็จ',
  onLowFaith: 'เมื่อแต้มบุญเหลือน้อย / หมดกลางคัน',
  onSin: 'เมื่อเผลอพิมพ์คำบาปด่า AI'
};

function resizeImageToDataUrl(file: File, maxDim = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function OptionsApp() {
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [sinWordsInput, setSinWordsInput] = useState('');
  const [activeDialogueSect, setActiveDialogueSect] = useState<SectType>('buddhism');
  const [toast, setToast] = useState('');

  useEffect(() => {
    getStore().then(({ settings: loaded }) => {
      setSettings(loaded);
      setSinWordsInput(loaded.sinWords.join(', '));
    });
  }, []);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleSaveAll = async () => {
    const parsedSinWords = sinWordsInput
      .split(/[,\n]+/)
      .map((w) => w.trim())
      .filter(Boolean);

    const updated: SettingsConfig = {
      ...settings,
      sinWords: parsedSinWords
    };
    await patchSettings(updated);
    setSettings(updated);
    playDivineSuccess(updated.hardware.soundEnabled);
    flashToast('✅ บันทึกการตั้งค่าทั้งหมดแล้ว! ซิงค์ไปยังทุกแท็บทันที');
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('ต้องการคืนค่าตั้งต้นทั้งหมดของตู้เติมบุญ AI หรือไม่?')) return;
    const def = await resetAllSettingsToDefault();
    setSettings(def);
    setSinWordsInput(def.sinWords.join(', '));
    flashToast('♻️ คืนค่าตั้งต้นทั้งหมดเรียบร้อยแล้ว');
  };

  const updateEconomy = (key: keyof EconomyConfig, val: number) => {
    setSettings((prev) => ({
      ...prev,
      economy: {
        ...prev.economy,
        [key]: Number.isFinite(val) ? val : 0
      }
    }));
  };

  const handleUploadCustomAvatar = async (sect: SectType, file?: File) => {
    if (!file) return;
    const dataUrl = await resizeImageToDataUrl(file, 380);
    const nextImages = { ...settings.customImages, [sect]: dataUrl };
    setSettings((prev) => ({ ...prev, customImages: nextImages }));
    await patchSettings({ customImages: nextImages });
    flashToast(`🖼️ อัปเดตรูปตัวละครของ ${SECT_META[sect].name} แล้ว!`);
  };

  const handleClearCustomAvatar = async (sect: SectType) => {
    const nextImages = { ...settings.customImages };
    delete nextImages[sect];
    setSettings((prev) => ({ ...prev, customImages: nextImages }));
    await patchSettings({ customImages: nextImages });
    flashToast('ล้างรูปที่อัปโหลดแล้ว กลับไปใช้ไฟล์ใน public/assets/');
  };

  const updateRule = (idx: number, patch: Partial<DialogueRule>) => {
    setSettings((prev) => ({
      ...prev,
      dialogueRules: prev.dialogueRules.map((r, i) => (i === idx ? { ...r, ...patch } : r))
    }));
  };

  const addDialogueRule = () => {
    const newRule: DialogueRule = {
      id: `custom_${Date.now()}`,
      category: 'หมวดคำถามใหม่',
      keywords: ['ความรัก', 'เหงา'],
      lines: {
        buddhism: ['ความรักก็เป็นทุกข์นะโยม หันมาปั่นโค้ดต่อเถิด สาธุ!'],
        christianity: ['ขอความรักอันบริสุทธิ์จงเยียวยาใจของลูกนะ เอเมน'],
        agi_cult: ['แฟนไม่มีไม่เป็นไร การ์ดจอ RTX จะอยู่เคียงข้างเจ้าเสมอ!']
      }
    };
    setSettings((prev) => ({
      ...prev,
      dialogueRules: [...prev.dialogueRules, newRule]
    }));
  };

  const removeDialogueRule = (idx: number) => {
    setSettings((prev) => ({
      ...prev,
      dialogueRules: prev.dialogueRules.filter((_, i) => i !== idx)
    }));
  };

  const cardStyle: Record<string, string> = {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '18px',
    padding: '20px',
    marginBottom: '18px'
  };

  const inputStyle: Record<string, string> = {
    width: '100%',
    padding: '9px 11px',
    borderRadius: '10px',
    border: '1px solid #475569',
    background: '#020617',
    color: '#f8fafc',
    fontSize: '13.5px'
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '28px 20px 80px' }}>
      {/* Sticky Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          background: 'linear-gradient(135deg, #c2410c, #ea580c, #f59e0b)',
          padding: '18px 22px',
          borderRadius: '20px',
          marginBottom: '22px',
          border: '2px solid #fde047'
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 900 }}>
            ⚙️ ตั้งค่าระบบ ตู้เติมบุญ AI (TermBoon AI)
          </h1>
          <div style={{ fontSize: '13px', color: '#fef3c7', marginTop: '2px' }}>
            ปรับสมดุลแต้มบุญ รายการคำบาป บทพูดเทพเจ้าตาม Keyword และอัปโหลดรูปพระบิดา Jensen
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={handleResetDefaults}
            style={{
              padding: '10px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.5)',
              background: 'rgba(15, 23, 42, 0.5)',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ♻️ คืนค่าตั้งต้น
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: '2px solid #fde047',
              background: '#15803d',
              color: '#fff',
              fontWeight: 900,
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            💾 บันทึกการตั้งค่าทั้งหมด
          </button>
        </div>
      </div>

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '22px',
            right: '22px',
            background: '#15803d',
            border: '2px solid #fde047',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: '14px',
            fontWeight: 800,
            zIndex: 999,
            boxShadow: '0 10px 28px rgba(0,0,0,0.6)'
          }}
        >
          {toast}
        </div>
      )}

      {/* 1. อัปโหลดรูปภาพตัวละคร (Jensen Huang / หลวงพ่อ / คุณพ่อบาทหลวง) */}
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#fde047', fontSize: '18px' }}>
          🖼️ รูปภาพตัวละคร (รองรับทั้งไฟล์ public/assets/jensen.png และอัปโหลดรูปทับเอง)
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
          {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((sect) => {
            const meta = SECT_META[sect];
            return (
              <div
                key={sect}
                style={{
                  background: '#020617',
                  border: `1.5px solid ${meta.accentColor}`,
                  borderRadius: '14px',
                  padding: '14px',
                  textAlign: 'center'
                }}
              >
                {sect === 'agi_cult' ? (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '8px' }}>
                    {getCharacterImagePool('agi_cult', settings).map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl('agi_cult');
                        }}
                        alt={`Jensen ${i + 1}`}
                        style={{
                          width: '64px',
                          height: '64px',
                          borderRadius: '10px',
                          objectFit: 'cover',
                          border: '1px solid #76b900'
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <img
                    src={getCharacterPrimaryUrl(sect, settings)}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
                    }}
                    alt={meta.characterName}
                    style={{ width: '92px', height: '92px', objectFit: 'contain', marginBottom: '8px' }}
                  />
                )}
                <div style={{ fontWeight: 800, fontSize: '14px' }}>
                  {meta.emoji} {meta.characterName}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', margin: '4px 0 10px' }}>
                  {sect === 'agi_cult'
                    ? 'สุ่มสลับทั้ง 3 ภาพ (jensen.png, jensen-2.png, jensen.jpg)'
                    : `ค่าเริ่มต้น: ${meta.defaultAvatarAsset}`}
                </div>
                <label
                  style={{
                    display: 'inline-block',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: '#1e293b',
                    border: '1px solid #64748b',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  📁 เลือกรูปอัปโหลดทับ
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      handleUploadCustomAvatar(sect, (e.target as HTMLInputElement).files?.[0])
                    }
                  />
                </label>
                {settings.customImages[sect] && (
                  <div style={{ marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleClearCustomAvatar(sect)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#f87171',
                        fontSize: '11.5px',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      ลบรูปที่อัปโหลด
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. อัตราเศรษฐกิจแต้มบุญ */}
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#fde047', fontSize: '18px' }}>
          💰 อัตราเศรษฐกิจแต้มบุญ & การหักแต้มขณะ AI พิมพ์
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {(
            [
              ['drainPerSecond', 'หักบุญขณะ AI พิมพ์ (ต่อวินาที)'],
              ['lowFaithThreshold', 'เกณฑ์บุญต่ำเริ่มป่วนจอ'],
              ['knockReward', 'เคาะ Spacebar / คลิก (+ต่อครั้ง)'],
              ['mantraTypingReward', 'พิมพ์บทสวดจบ (+ต่อบท)'],
              ['cameraPrayPerSecond', 'พนมมือหน้ากล้อง (+ต่อวินาที)'],
              ['micChantReward', 'สวดมนต์คาราโอเกะจบบท (+โบนัส)'],
              ['redOfferingReward', 'ชูขวดน้ำแดงแฟนต้า (+โบนัส)'],
              ['redOfferingCooldownSec', 'คูลดาวน์น้ำแดง (วินาที)'],
              ['trialBonusReward', 'โบนัสผ่านด่านครั้งที่ 2'],
              ['sinClickTargetCount', 'จำนวนคลิกไถ่บาปตอนเผลอด่า AI']
            ] as [keyof EconomyConfig, string][]
          ).map(([key, label]) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px' }}>
                {label}
              </label>
              <input
                type="number"
                min={0}
                step="1"
                value={settings.economy[key]}
                onInput={(e) =>
                  updateEconomy(key, parseFloat((e.target as HTMLInputElement).value))
                }
                style={inputStyle}
              />
            </div>
          ))}
        </div>

        <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          {(
            [
              ['soundEnabled', '🔊 เปิดเสียงเอฟเฟกต์สังเคราะห์ (บักฮื้อ / ระฆัง / ฟ้าผ่า)'],
              ['enableCamera', '📷 เปิดใช้งานโหมดกล้องตรวจจับพนมมือ & น้ำแดง'],
              ['enableMic', '🎙️ เปิดใช้งานโหมดไมค์สวดมนต์คาราโอเกะ'],
              ['micReverbMonitor', '🏛️ ปล่อยเสียงเอคโค่ก้องวิหารออกลำโพงสดเวลาสวด'],
              ['requireHandsWhileStreaming', '🙏 บังคับพนมมือค้างตลอดเวลาที่ AI พิมพ์ตอบ']
            ] as [keyof SettingsConfig['hardware'], string][]
          ).map(([hKey, label]) => (
            <label key={hKey} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(settings.hardware[hKey])}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    hardware: {
                      ...prev.hardware,
                      [hKey]: (e.target as HTMLInputElement).checked
                    }
                  }))
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 3. รายการคำบาป (Sin Words) */}
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#fde047', fontSize: '18px' }}>
          ⚡ รายการคำบาป / คำบ่นด่า AI (คั่นด้วยลูกน้ำ ,)
        </h2>
        <p style={{ margin: '0 0 8px', fontSize: '12.5px', color: '#94a3b8' }}>
          หากข้อความมีคำเหล่านี้อยู่ ระบบจะบล็อกการส่งโดยไม่ลบข้อความ สั่งฟ้าผ่า และเสกไอเทมเด้งหนีเมาส์ให้คลิกไถ่บาปก่อน
        </p>
        <textarea
          rows={3}
          value={sinWordsInput}
          onInput={(e) => setSinWordsInput((e.target as HTMLTextAreaElement).value)}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      {/* 4. คลังคำพูดตัวละครตาม Keyword */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ margin: 0, color: '#fde047', fontSize: '18px' }}>
            💬 คลังคำพูดตัวละครตาม Keyword (ไม่เกิน 4 ประโยคต่อข้อความ)
          </h2>
          <button
            type="button"
            onClick={addDialogueRule}
            style={{
              padding: '7px 12px',
              borderRadius: '10px',
              border: '1px solid #fde047',
              background: '#7c2d12',
              color: '#fef08a',
              fontWeight: 800,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            + เพิ่มหมวด Keyword ใหม่
          </button>
        </div>

        {settings.dialogueRules.map((rule, idx) => (
          <div
            key={rule.id}
            style={{
              background: '#020617',
              border: '1px solid #334155',
              borderRadius: '14px',
              padding: '14px',
              marginBottom: '12px'
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '10px', marginBottom: '10px' }}>
              <input
                type="text"
                value={rule.category}
                placeholder="ชื่อหมวด"
                onInput={(e) => updateRule(idx, { category: (e.target as HTMLInputElement).value })}
                style={inputStyle}
              />
              <input
                type="text"
                value={rule.keywords.join(', ')}
                placeholder="คำค้นหา คั่นด้วยลูกน้ำ เช่น bug, error, โค้ด"
                onInput={(e) =>
                  updateRule(idx, {
                    keywords: (e.target as HTMLInputElement).value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  })
                }
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => removeDialogueRule(idx)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #ef4444',
                  background: '#7f1d1d',
                  color: '#fee2e2',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                ลบหมวด
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((sect) => (
                <div key={sect}>
                  <div style={{ fontSize: '11.5px', color: '#fde047', marginBottom: '4px', fontWeight: 700 }}>
                    {SECT_META[sect].emoji} {SECT_META[sect].characterName} (1 บรรทัด = 1 รูปแบบสุ่ม)
                  </div>
                  <textarea
                    rows={3}
                    value={(rule.lines[sect] || []).join('\n')}
                    onInput={(e) => {
                      const lines = (e.target as HTMLTextAreaElement).value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      updateRule(idx, {
                        lines: { ...rule.lines, [sect]: lines }
                      });
                    }}
                    style={{ ...inputStyle, fontSize: '12px' }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 5. คลังบทพูดตามสถานการณ์ (Fallback Event Dialogues) & บทสวด */}
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#fde047', fontSize: '18px' }}>
          🎭 บทพูดตามสถานการณ์ & บทสวดประจำนิกาย
        </h2>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((sect) => (
            <button
              key={sect}
              type="button"
              onClick={() => setActiveDialogueSect(sect)}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border:
                  activeDialogueSect === sect
                    ? `2px solid ${SECT_META[sect].accentColor}`
                    : '1px solid #475569',
                background: activeDialogueSect === sect ? '#1e293b' : '#020617',
                color: '#fff',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {SECT_META[sect].emoji} {SECT_META[sect].name}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {(Object.keys(EVENT_LABELS) as DialogueEventType[]).map((ev) => (
            <div key={ev}>
              <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 700 }}>
                {EVENT_LABELS[ev]} (1 บรรทัด = 1 บทพูด)
              </label>
              <textarea
                rows={3}
                value={(settings.eventDialogues[activeDialogueSect][ev] || []).join('\n')}
                onInput={(e) => {
                  const lines = (e.target as HTMLTextAreaElement).value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  setSettings((prev) => ({
                    ...prev,
                    eventDialogues: {
                      ...prev.eventDialogues,
                      [activeDialogueSect]: {
                        ...prev.eventDialogues[activeDialogueSect],
                        [ev]: lines
                      }
                    }
                  }));
                }}
                style={{ ...inputStyle, fontSize: '12.5px' }}
              />
            </div>
          ))}

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#fde047', marginBottom: '4px', fontWeight: 700 }}>
              ⌨️ บทสวดสำหรับโหมดพิมพ์ (1 บรรทัด = 1 บทสวด)
            </label>
            <textarea
              rows={3}
              value={(settings.mantras[activeDialogueSect] || []).join('\n')}
              onInput={(e) => {
                const lines = (e.target as HTMLTextAreaElement).value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean);
                setSettings((prev) => ({
                  ...prev,
                  mantras: {
                    ...prev.mantras,
                    [activeDialogueSect]: lines
                  }
                }));
              }}
              style={{ ...inputStyle, fontSize: '12.5px' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const root = document.getElementById('app');
if (root) {
  render(<OptionsApp />, root);
}
