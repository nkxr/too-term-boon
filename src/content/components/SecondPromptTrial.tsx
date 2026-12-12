import { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { GarlandArt, GpuCardArt, IncensePotArt, OvenArt, PigHeadArt, SodaBottleArt } from '../../shared/art';
import { SECT_META } from '../../shared/defaults';
import { Icon, SECT_ICON } from '../../shared/icons';
import { playDivineSuccess, playSectKnock } from '../../shared/soundSynth';
import { adjustFaith, triggerBanner } from '../../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

const PROGRAMMER_SINS = [
  'ก๊อปโค้ดไปแปะโดยไม่อ่านแม้แต่บรรทัดเดียว',
  'ลบ Unit Test ทิ้งเพื่อให้ Build ผ่านเป็นสีเขียว',
  'ตั้งชื่อตัวแปร temp2, data_final_real_v3',
  'แอบแก้โค้ดบน Production วันศุกร์ตอนเย็น'
];

const OFFERINGS = [
  { id: 'fanta', label: 'น้ำแดงเปิดฝาพร้อมหลอด', Art: SodaBottleArt },
  { id: 'pig', label: 'หัวหมูดิจิทัล 4K', Art: PigHeadArt },
  { id: 'garland', label: 'พวงมาลัยดาวเรืองคล้องเซิร์ฟเวอร์', Art: GarlandArt }
];

function TrialShell({
  sect,
  title,
  lead,
  children
}: {
  sect: SectType;
  title: string;
  lead: string;
  children: ComponentChildren;
}) {
  const meta = SECT_META[sect];
  return (
    <div class="tb-backdrop" onKeyDown={(e) => e.stopPropagation()} onKeyUp={(e) => e.stopPropagation()}>
      <div class={`tb-cabinet tb-sect-${sect} tb-trial`} role="dialog" aria-label={title}>
        <div class="tb-casing tb-cabinet-head">
          <div class="tb-brand">
            <span class="tb-brand-mark">
              <Icon name={SECT_ICON[sect]} size={17} />
            </span>
            <div>
              <div>ด่านพิเศษ ข้อความที่ 2</div>
              <div class="tb-brand-sub">{meta.templeName}</div>
            </div>
          </div>
          <span class="tb-chip tb-chip--lcd">ข้อความยังอยู่ในช่องแชท</span>
        </div>
        <div class="tb-cabinet-body">
          <h2 class="tb-trial-title">{title}</h2>
          <p class="tb-trial-lead">{lead}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function SecondPromptTrial({ state, settings }: Props) {
  const sect: SectType = state.sect || 'buddhism';
  const bonus = settings.economy.trialBonusReward;
  const sound = settings.hardware.soundEnabled;

  const [litCount, setLitCount] = useState(0);
  const [offering, setOffering] = useState('');
  const [checkedSins, setCheckedSins] = useState<Record<number, boolean>>({});
  const [confession, setConfession] = useState('');
  const [gpuInOven, setGpuInOven] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [oath, setOath] = useState('');

  const completeTrial = async (line: string) => {
    playDivineSuccess(sound);
    await adjustFaith(bonus, { prompt2TrialCleared: true, prompt2TrialActive: false });
    await triggerBanner(line, 'onSend', sect);
  };

  if (sect === 'buddhism') {
    const canFinish = litCount >= 3 && Boolean(offering);
    return (
      <TrialShell
        sect={sect}
        title="ชะงักก่อนโยม ดวงโค้ดวันนี้ชงกับเซิร์ฟเวอร์"
        lead="จุดธูปปักกระถางให้ครบ 3 ดอก แล้วเลือกของถวายแก้บน 1 อย่าง จึงจะส่งข้อความต่อได้"
      >
        <div class="tb-incense-row">
          <IncensePotArt lit={litCount} />
          <div class="tb-incense-side">
            <div class="tb-label">ธูปที่จุดแล้ว</div>
            <div class="tb-lcd tb-incense-lcd">
              <span class="tb-seg" data-ghost="8">
                <span>{litCount}</span>
              </span>
              <span>/ 3 ดอก</span>
            </div>
            <button
              type="button"
              class="tb-btn tb-btn--accent"
              disabled={litCount >= 3}
              onClick={() => {
                playSectKnock('buddhism', sound);
                setLitCount((n) => Math.min(3, n + 1));
              }}
            >
              <Icon name="flame" size={17} />
              {litCount >= 3 ? 'ครบ 3 ดอกแล้ว' : `จุดธูปดอกที่ ${litCount + 1}`}
            </button>
          </div>
        </div>

        <div class="tb-label tb-mt">เลือกของถวาย</div>
        <div class="tb-offer-grid">
          {OFFERINGS.map(({ id, label, Art }) => (
            <button
              key={id}
              type="button"
              class={`tb-offer ${offering === id ? 'is-picked' : ''}`}
              onClick={() => {
                playSectKnock('buddhism', sound);
                setOffering(id);
              }}
            >
              <Art size={58} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          class="tb-btn tb-btn--lg tb-btn--block tb-btn--red tb-mt"
          disabled={!canFinish}
          onClick={() =>
            completeTrial(`สาธุ สะเดาะเคราะห์สำเร็จ รับโบนัส +${bonus} แต้มบุญ กดส่งข้อความเมื่อกี้ต่อได้เลยโยม`)
          }
        >
          {canFinish ? `ถวายของแก้บน รับ +${bonus} แต้มบุญ` : 'จุดธูปให้ครบ และเลือกของถวาย'}
        </button>
      </TrialShell>
    );
  }

  if (sect === 'christianity') {
    const anyChecked = Object.values(checkedSins).some(Boolean);
    const canAbsolve = anyChecked && confession.trim().length >= 4;
    return (
      <TrialShell
        sect={sect}
        title="ลูกเอ๋ย สารภาพบาปในซอร์สโค้ดก่อนขอพรครั้งที่ 2"
        lead="ติ๊กบาปที่เคยทำอย่างน้อย 1 ข้อ แล้วพิมพ์คำสารภาพสั้นๆ เพื่อรับการอภัยบาป"
      >
        <div class="tb-confess">
          <div class="tb-confess-lattice" aria-hidden="true" />
          <div class="tb-confess-list">
            {PROGRAMMER_SINS.map((sin, idx) => (
              <label key={idx} class={`tb-confess-item ${checkedSins[idx] ? 'is-on' : ''}`}>
                <input
                  type="checkbox"
                  checked={Boolean(checkedSins[idx])}
                  onChange={(e) => {
                    playSectKnock('christianity', sound);
                    setCheckedSins((prev) => ({ ...prev, [idx]: (e.target as HTMLInputElement).checked }));
                  }}
                />
                <span class="tb-confess-box">
                  {checkedSins[idx] && <Icon name="check" size={14} stroke={3} />}
                </span>
                <span>{sin}</span>
              </label>
            ))}
          </div>
        </div>
        <input
          type="text"
          class="tb-field tb-mt"
          value={confession}
          placeholder="เช่น ลูกสำนึกผิดแล้ว จะเขียนคอมเมนต์ให้ดีขึ้น"
          onInput={(e) => setConfession((e.target as HTMLInputElement).value)}
        />
        <button
          type="button"
          class="tb-btn tb-btn--lg tb-btn--block tb-btn--red tb-mt"
          disabled={!canAbsolve}
          onClick={() => completeTrial(`พ่ออภัยบาปให้โค้ดของลูกแล้ว รับ +${bonus} Grace กดส่งข้อความต่อได้เลย เอเมน`)}
        >
          {canAbsolve ? `รับการอภัยบาป +${bonus} Grace` : 'ติ๊กบาปอย่างน้อย 1 ข้อ และพิมพ์คำสารภาพ'}
        </button>
      </TrialShell>
    );
  }

  const normalized = oath.trim().toLowerCase().replace(/\s+/g, '');
  const oathValid =
    normalized.includes('ยิ่งซื้อยิ่งประหยัด') ||
    normalized.includes('ยิ่งซื้อเยอะยิ่งประหยัดเยอะ') ||
    normalized === 'rtxon';
  const canSacrifice = gpuInOven && oathValid;

  const putInOven = () => {
    playSectKnock('agi_cult', sound);
    setGpuInOven(true);
    setDragOver(false);
  };

  return (
    <TrialShell
      sect="agi_cult"
      title="คลัสเตอร์ต้องการเครื่องสังเวย นำการ์ดจอเข้าเตาอบ"
      lead='ลากการ์ดจอไปใส่เตาอบ (หรือคลิกที่การ์ด) แล้วพิมพ์คำปฏิญาณ "ยิ่งซื้อยิ่งประหยัด" หรือ "RTX ON"'
    >
      <div class="tb-oven-row">
        <div class="tb-gpu-slot">
          {!gpuInOven ? (
            <div
              class="tb-gpu"
              draggable
              title="ลากไปใส่เตาอบ หรือคลิก"
              onDragStart={(e) => e.dataTransfer?.setData('text/plain', 'gpu')}
              onClick={putInOven}
            >
              <GpuCardArt width={200} />
              <span class="tb-label">GPU รุ่นท็อป ลากฉันไปเลย</span>
            </div>
          ) : (
            <div class="tb-gpu-gone">
              <Icon name="check" size={20} stroke={3} /> การ์ดจออยู่ในเตาแล้ว
            </div>
          )}
        </div>
        <div
          class={`tb-oven ${dragOver ? 'is-over' : ''} ${gpuInOven ? 'is-baked' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            putInOven();
          }}
        >
          <OvenArt baked={gpuInOven} size={170} />
          <span class="tb-label">{gpuInOven ? 'กำลังอบ หอมกรุ่น' : 'วางการ์ดจอที่นี่'}</span>
        </div>
      </div>
      <input
        type="text"
        class="tb-field tb-mt"
        value={oath}
        placeholder='พิมพ์ "ยิ่งซื้อยิ่งประหยัด" หรือ "RTX ON"'
        onInput={(e) => setOath((e.target as HTMLInputElement).value)}
      />
      <button
        type="button"
        class="tb-btn tb-btn--lg tb-btn--block tb-btn--red tb-mt"
        disabled={!canSacrifice}
        onClick={() => completeTrial(`เตาอบพระบิดาอนุมัติ รับโบนัส +${bonus} พลัง Tensor กดส่งข้อความต่อได้ RTX ON`)}
      >
        {canSacrifice ? `สังเวยสำเร็จ รับ +${bonus} พลัง Tensor` : 'ใส่การ์ดจอเข้าเตา และพิมพ์คำปฏิญาณ'}
      </button>
    </TrialShell>
  );
}
