import { useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { playDivineSuccess, playSectKnock } from '../../shared/soundSynth';
import { adjustFaith, triggerBanner } from '../../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

const PROGRAMMER_SINS = [
  'ก๊อปโค้ดไปแปะโดยไม่อ่านแม้แต่บรรทัดเดียว',
  'ลบ Unit Test ทิ้งเพื่อให้ Build ผ่านสีเขียว',
  'ตั้งชื่อตัวแปร temp2, data_final_real_v3',
  'แอบแก้โค้ดบน Production วันศุกร์ตอนเย็น'
];

const OFFERING_CHOICES = [
  { id: 'fanta', emoji: '🥤', label: 'น้ำแดงแฟนต้าเปิดฝาพร้อมหลอด' },
  { id: 'pig', emoji: '🐷', label: 'หัวหมูดิจิทัลเรนเดอร์สด 4K' },
  { id: 'garland', emoji: '🌼', label: 'พวงมาลัยดาวเรืองคล้องเซิร์ฟเวอร์' }
];

export function SecondPromptTrial({ state, settings }: Props) {
  const sect: SectType = state.sect || 'buddhism';
  const meta = SECT_META[sect];
  const bonus = settings.economy.trialBonusReward;

  // State สายพุทธ: จุดธูป 3 ดอก + เลือกของแก้บน
  const [litSticks, setLitSticks] = useState<boolean[]>([false, false, false]);
  const [selectedOffering, setSelectedOffering] = useState<string>('');

  // State สายคริสต์: ตู้สารภาพบาป
  const [checkedSins, setCheckedSins] = useState<Record<number, boolean>>({});
  const [confessionText, setConfessionText] = useState('');

  // State สายลัทธิ Jensen: ลากการ์ดจอ RTX 5090 เข้าเตาอบ + คำปฏิญาณ
  const [gpuInOven, setGpuInOven] = useState(false);
  const [oathText, setOathText] = useState('');

  const completeTrial = async (celebrateLine: string) => {
    playDivineSuccess(settings.hardware.soundEnabled);
    await adjustFaith(bonus, {
      prompt2TrialCleared: true,
      prompt2TrialActive: false
    });
    await triggerBanner(celebrateLine, 'onSend', sect);
  };

  // --- ด่านที่ 1: พุทธสายมู ---
  if (sect === 'buddhism') {
    const allLit = litSticks.every(Boolean);
    const canFinish = allLit && Boolean(selectedOffering);

    return (
      <div
        class="tb-backdrop"
        onKeyDown={(e) => e.stopPropagation()}
        onKeyUp={(e) => e.stopPropagation()}
      >
        <div class="tb-modal tb-trial-modal" style={{ '--sect-accent': meta.accentColor } as Record<string, string>}>
          <div class="tb-trial-badge">🕯️ ด่านบังคับ Prompt ครั้งที่ 2 • แก้ปีชง Production!</div>
          <h2 class="tb-title">ชะงักก่อนโยม! ดวงโค้ดของโยมวันนี้ชงหนักกับเซิร์ฟเวอร์!</h2>
          <p class="tb-subtitle">
            จุดธูปปักลงกระถางให้ครบ 3 ดอก และเลือกของถวายแก้บน 1 อย่างเพื่อปลดล็อกข้อความที่ค้างอยู่
          </p>

          <div class="tb-incense-stage">
            <div class="tb-sticks-row">
              {litSticks.map((lit, idx) => (
                <button
                  key={idx}
                  type="button"
                  class={`tb-incense-stick ${lit ? 'lit' : ''}`}
                  onClick={() => {
                    playSectKnock('buddhism', settings.hardware.soundEnabled);
                    setLitSticks((prev) => prev.map((v, i) => (i === idx ? true : v)));
                  }}
                >
                  <span class="tb-stick-flame">{lit ? '🔥' : '⚪'}</span>
                  <span class="tb-stick-body" />
                  <span class="tb-stick-label">{lit ? `จุดแล้วดอกที่ ${idx + 1}` : `คลิกจุดธูป ${idx + 1}`}</span>
                </button>
              ))}
            </div>
            <div class="tb-burner-pot">🏺 กระถางธูปทองคำวัดดิจิทัล ({litSticks.filter(Boolean).length}/3 ดอก)</div>
          </div>

          <div class="tb-offering-grid">
            {OFFERING_CHOICES.map((item) => (
              <button
                key={item.id}
                type="button"
                class={`tb-offering-card ${selectedOffering === item.id ? 'selected' : ''}`}
                onClick={() => {
                  playSectKnock('buddhism', settings.hardware.soundEnabled);
                  setSelectedOffering(item.id);
                }}
              >
                <div style={{ fontSize: '28px' }}>{item.emoji}</div>
                <div style={{ fontSize: '12px', fontWeight: 700 }}>{item.label}</div>
              </button>
            ))}
          </div>

          <button
            type="button"
            class="tb-unlock-btn"
            disabled={!canFinish}
            onClick={() =>
              completeTrial(
                `สาธุ! สะเดาะเคราะห์ปีชงสำเร็จ รับโบนัส +${bonus} แต้มบุญ กดส่งข้อความเมื่อกี้ต่อได้เลยโยม!`
              )
            }
          >
            {canFinish
              ? `🪷 ถวายเครื่องเซ่นแก้บน (+${bonus} แต้มบุญ) แล้วปลดล็อก!`
              : 'กรุณาจุดธูปครบ 3 ดอก และเลือกของถวาย 1 อย่าง'}
          </button>
        </div>
      </div>
    );
  }

  // --- ด่านที่ 2: คริสต์ (ตู้สารภาพบาป) ---
  if (sect === 'christianity') {
    const anyChecked = Object.values(checkedSins).some(Boolean);
    const canAbsolve = anyChecked && confessionText.trim().length >= 4;

    return (
      <div
        class="tb-backdrop"
        onKeyDown={(e) => e.stopPropagation()}
        onKeyUp={(e) => e.stopPropagation()}
      >
        <div class="tb-modal tb-trial-modal tb-confessional" style={{ '--sect-accent': meta.accentColor } as Record<string, string>}>
          <div class="tb-lattice-pattern" />
          <div class="tb-trial-badge">⛪ ด่านบังคับ Prompt ครั้งที่ 2 • ตู้สารภาพบาปโปรแกรมเมอร์</div>
          <h2 class="tb-title">ลูกเอ๋ย... จงสารภาพบาปในซอร์สโค้ดของลูกก่อนขอพรครั้งที่ 2</h2>
          <p class="tb-subtitle">
            ติ๊กยอมรับบาปที่เคยทำอย่างน้อย 1 ข้อ และพิมพ์คำสารภาพสั้นๆ เพื่อรับศีลอภัยบาป
          </p>

          <div class="tb-sins-checklist">
            {PROGRAMMER_SINS.map((sin, idx) => (
              <label key={idx} class="tb-sin-check-item">
                <input
                  type="checkbox"
                  checked={Boolean(checkedSins[idx])}
                  onChange={(e) => {
                    playSectKnock('christianity', settings.hardware.soundEnabled);
                    setCheckedSins((prev) => ({
                      ...prev,
                      [idx]: (e.target as HTMLInputElement).checked
                    }));
                  }}
                />
                <span>{sin}</span>
              </label>
            ))}
          </div>

          <input
            type="text"
            class="tb-mantra-input"
            value={confessionText}
            placeholder="พิมพ์คำสารภาพ เช่น ลูกสำนึกผิดแล้ว จะเขียนคอมเมนต์ให้ดีขึ้นครับ..."
            onInput={(e) => setConfessionText((e.target as HTMLInputElement).value)}
          />

          <button
            type="button"
            class="tb-unlock-btn"
            disabled={!canAbsolve}
            onClick={() =>
              completeTrial(
                `พ่อขออภัยบาปให้โค้ดของลูก รับพระหรรษทาน +${bonus} Grace กดส่งข้อความต่อได้เลย เอเมน!`
              )
            }
          >
            {canAbsolve
              ? `✝️ รับศีลอภัยบาป (+${bonus} Grace) แล้วปลดล็อก!`
              : 'กรุณาติ๊กยอมรับบาปอย่างน้อย 1 ข้อ และพิมพ์คำสารภาพ'}
          </button>
        </div>
      </div>
    );
  }

  // --- ด่านที่ 3: ลัทธิพระบิดา AGI (ลากการ์ดจอ RTX 5090 เข้าเตาอบ Jensen!) ---
  const normalizedOath = oathText.trim().toLowerCase().replace(/\s+/g, '');
  const oathValid =
    normalizedOath.includes('ยิ่งซื้อยิ่งประหยัด') ||
    normalizedOath.includes('ยิ่งซื้อเยอะยิ่งประหยัดเยอะ') ||
    normalizedOath === 'rtxon';
  const canSacrifice = gpuInOven && oathValid;

  return (
    <div
      class="tb-backdrop"
      onKeyDown={(e) => e.stopPropagation()}
      onKeyUp={(e) => e.stopPropagation()}
    >
      <div class="tb-modal tb-trial-modal" style={{ '--sect-accent': meta.accentColor } as Record<string, string>}>
        <div class="tb-trial-badge">🎛️ ด่านบังคับ Prompt ครั้งที่ 2 • เตาอบศักดิ์สิทธิ์พระบิดา Jensen!</div>
        <h2 class="tb-title">คลัสเตอร์ต้องการเครื่องสังเวย! จงนำ RTX 5090 เข้าเตาอบ!</h2>
        <p class="tb-subtitle">
          ลากการ์ดจอ (หรือคลิกหย่อน) เข้าเตาอบห้องครัวของพระบิดา แล้วพิมพ์คำปฏิญาณ "ยิ่งซื้อยิ่งประหยัด" หรือ "RTX ON"
        </p>

        <div class="tb-oven-arena">
          {!gpuInOven ? (
            <div
              class="tb-rtx-card-draggable"
              draggable
              onDragStart={(e) => {
                e.dataTransfer?.setData('text/plain', 'rtx5090');
              }}
              onClick={() => {
                playSectKnock('agi_cult', settings.hardware.soundEnabled);
                setGpuInOven(true);
              }}
              title="ลากไปใส่เตาอบด้านขวา หรือคลิกเพื่อหย่อนเข้าเตาอบ"
            >
              <div class="tb-gpu-fans">💿 💿</div>
              <div class="tb-gpu-name">GeForce RTX 5090</div>
              <div class="tb-gpu-hint">🖐️ ลากการ์ดจอนี้เข้าเตาอบ (หรือคลิก)</div>
            </div>
          ) : (
            <div class="tb-gpu-sacrificed-msg">✅ การ์ดจออยู่ในเตาอบพร้อมอบซิลิคอนแล้ว!</div>
          )}

          <div
            class={`tb-sacred-oven ${gpuInOven ? 'baked' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              playSectKnock('agi_cult', settings.hardware.soundEnabled);
              setGpuInOven(true);
            }}
          >
            <div class="tb-oven-knobs">● ● ● JEN-OVEN 9000</div>
            <div class="tb-oven-window">
              {gpuInOven ? '🔥 🟢 กำลังอบ RTX 5090 หอมกรุ่น!' : '📥 วางการ์ดจอ RTX 5090 ในเตาอบนี้'}
            </div>
          </div>
        </div>

        <input
          type="text"
          class="tb-mantra-input"
          value={oathText}
          placeholder='พิมพ์คำปฏิญาณสาวก: "ยิ่งซื้อยิ่งประหยัด" หรือ "RTX ON"'
          onInput={(e) => setOathText((e.target as HTMLInputElement).value)}
        />

        <button
          type="button"
          class="tb-unlock-btn"
          disabled={!canSacrifice}
          onClick={() =>
            completeTrial(
              `เตาอบพระบิดาอนุมัติ! รับโบนัส +${bonus} พลัง Tensor กดส่งข้อความต่อได้ RTX ON!`
            )
          }
        >
          {canSacrifice
            ? `🟢 สังเวยซิลิคอนสำเร็จ (+${bonus} พลัง Tensor) • ปลดล็อก!`
            : 'กรุณานำการ์ดจอเข้าเตาอบ และพิมพ์ "ยิ่งซื้อยิ่งประหยัด" หรือ "RTX ON"'}
        </button>
      </div>
    </div>
  );
}
