import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, getCharacterPrimaryUrl } from '../../shared/assetUrl';
import { playDivineSuccess } from '../../shared/soundSynth';
import { patchState, triggerBanner } from '../../shared/storage';
import { SectType, SettingsConfig } from '../../shared/types';

interface Props {
  settings: SettingsConfig;
  onClose?: () => void;
}

const SECT_TEASERS: Record<SectType, { haunt: string; trial: string; sin: string }> = {
  buddhism: {
    haunt: 'บุญต่ำ: ควันธูปคลุ้งบังจอ (ใช้เมาส์ถูปัดควันได้)',
    trial: 'ด่านครั้งที่ 2: จุดธูป 3 ดอก + ถวายน้ำแดงแก้ปีชง Production',
    sin: 'เผลอด่า AI: ฟ้าผ่า + เคาะปลาไม้บักฮื้อเด้งหนี 10 ครั้ง'
  },
  christianity: {
    haunt: 'Grace ต่ำ: วิหารมืดสนิท เหลือแสงเทียนส่องตามเมาส์',
    trial: 'ด่านครั้งที่ 2: เข้าตู้สารภาพบาปโปรแกรมเมอร์',
    sin: 'เผลอด่า AI: ออร์แกนเพี้ยน + สั่นระฆังติดปีกบินหนี 10 ครั้ง'
  },
  agi_cult: {
    haunt: 'Tensor ต่ำ: การ์ดจอใกล้แต๊บ OUT OF VRAM เด้งหลบเมาส์',
    trial: 'ด่านครั้งที่ 2: ลากการ์ดจอ RTX 5090 เข้าเตาอบพระบิดา',
    sin: 'ตอน AI พิมพ์: พระบิดา Jensen ลอยขึ้นพร้อมลำแสงสวรรค์ RTX!'
  }
};

export function SectSelectorModal({ settings, onClose }: Props) {
  const chooseSect = async (sect: SectType) => {
    playDivineSuccess(settings.hardware.soundEnabled);
    await patchState({ sect });
    const meta = SECT_META[sect];
    await triggerBanner(
      `ยินดีต้อนรับสู่${meta.templeName}! อย่าลืมเติม${meta.unit}ก่อนส่งข้อความนะ!`,
      'onSend',
      sect
    );
    onClose?.();
  };

  return (
    <div class="tb-backdrop">
      <div class="tb-modal tb-sect-modal">
        <div class="tb-kiosk-top-strip">🏧 ตู้เติมบุญ AI • เลือกนิกายประจำจิตวิญญาณ</div>
        <h2 class="tb-title">กรุณาเลือกศาสนา / นิกายก่อนขอพรจาก AI</h2>
        <p class="tb-subtitle">
          เติมบุญง่ายๆ ได้ทุกโมเดล • ค่าธรรมเนียม 0 บาท • ใช้ศรัทธาล้วนๆ
        </p>

        <div class="tb-sect-grid">
          {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((sect) => {
            const meta = SECT_META[sect];
            const teaser = SECT_TEASERS[sect];
            return (
              <button
                key={sect}
                type="button"
                class="tb-sect-card"
                style={{ '--sect-accent': meta.accentColor } as Record<string, string>}
                onClick={() => chooseSect(sect)}
              >
                <div class="tb-sect-avatar-wrap">
                  <img
                    src={getCharacterPrimaryUrl(sect, settings)}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
                    }}
                    alt={meta.characterName}
                    class="tb-sect-avatar"
                  />
                </div>
                <div class="tb-sect-badge">
                  {meta.emoji} {meta.name}
                </div>
                <div class="tb-sect-temple">{meta.templeName}</div>
                <div class="tb-sect-unit">หน่วยพลัง: {meta.unit}</div>
                <ul class="tb-sect-list">
                  <li>{teaser.haunt}</li>
                  <li>{teaser.trial}</li>
                  <li>{teaser.sin}</li>
                </ul>
                <div class="tb-sect-cta" style={{ background: meta.bgGradient }}>
                  ฝากตัวเป็นศิษย์สายนี้
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
