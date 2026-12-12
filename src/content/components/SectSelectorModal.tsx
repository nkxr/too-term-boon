import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, getCharacterPrimaryUrl } from '../../shared/assetUrl';
import { Icon, IconName, SECT_ICON } from '../../shared/icons';
import { playDivineSuccess } from '../../shared/soundSynth';
import { patchState, triggerBanner } from '../../shared/storage';
import { SectType, SettingsConfig } from '../../shared/types';

interface Props {
  settings: SettingsConfig;
  currentSect: SectType | null;
  onClose?: () => void;
}

const SECT_TEASERS: Record<SectType, { icon: IconName; text: string }[]> = {
  buddhism: [
    { icon: 'flame', text: 'บุญต่ำ ควันธูปคลุ้งบังจอ เอาเมาส์ปัดได้' },
    { icon: 'candle', text: 'ครั้งที่ 2 จุดธูป 3 ดอก ถวายของแก้ปีชง' },
    { icon: 'bolt', text: 'ด่า AI โดนฟ้าผ่า ต้องเคาะปลาไม้ที่เด้งหนี' }
  ],
  christianity: [
    { icon: 'candle', text: 'Grace ต่ำ วิหารมืด เหลือแสงเทียนตามเมาส์' },
    { icon: 'receipt', text: 'ครั้งที่ 2 เข้าตู้สารภาพบาปโปรแกรมเมอร์' },
    { icon: 'bolt', text: 'ด่า AI ออร์แกนเพี้ยน ต้องไล่จับระฆังติดปีก' }
  ],
  agi_cult: [
    { icon: 'alert', text: 'Tensor ต่ำ ป๊อปอัป OUT OF VRAM หลบเมาส์' },
    { icon: 'chip', text: 'ครั้งที่ 2 ลากการ์ดจอเข้าเตาอบพระบิดา' },
    { icon: 'play', text: 'ตอน AI พิมพ์ พระบิดาลอยขึ้นจากขอบจอ' }
  ]
};

export function SectSelectorModal({ settings, currentSect, onClose }: Props) {
  const chooseSect = async (sect: SectType) => {
    playDivineSuccess(settings.hardware.soundEnabled);
    await patchState({ sect });
    const meta = SECT_META[sect];
    await triggerBanner(`ยินดีต้อนรับสู่${meta.templeName} อย่าลืมเติม${meta.unit}ก่อนส่งข้อความนะ`, 'onSend', sect);
    onClose?.();
  };

  return (
    <div class="tb-backdrop">
      <div class="tb-cabinet tb-cabinet--wide" role="dialog" aria-label="เลือกสาย">
        <div class="tb-casing tb-cabinet-head">
          <div class="tb-brand">
            <span class="tb-brand-mark">
              <Icon name="kiosk" size={17} />
            </span>
            <div>
              <div>เลือกสายก่อนขอพรจาก AI</div>
              <div class="tb-brand-sub">แต่ละสายมีหน่วยพลัง ตัวละคร และด่านป่วนของตัวเอง</div>
            </div>
          </div>
          {currentSect && onClose && (
            <button type="button" class="tb-btn tb-btn--sm tb-btn--icon" title="ปิด" onClick={onClose}>
              <Icon name="close" size={16} />
            </button>
          )}
        </div>

        <div class="tb-cabinet-body">
          <div class="tb-sect-grid">
            {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((sect, i) => {
              const meta = SECT_META[sect];
              const active = currentSect === sect;
              return (
                <button
                  key={sect}
                  type="button"
                  class={`tb-sect-card tb-sect-${sect} ${active ? 'is-active' : ''}`}
                  onClick={() => chooseSect(sect)}
                >
                  <span class="tb-sect-num">{i + 1}</span>
                  <img
                    class="tb-sect-avatar"
                    src={getCharacterPrimaryUrl(sect, settings)}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
                    }}
                    alt={meta.characterName}
                  />
                  <span class="tb-sect-name">
                    <Icon name={SECT_ICON[sect]} size={17} />
                    {meta.name}
                  </span>
                  <span class="tb-sect-temple">{meta.templeName}</span>
                  <span class="tb-chip tb-chip--lcd">หน่วย: {meta.unit}</span>
                  <ul class="tb-sect-list">
                    {SECT_TEASERS[sect].map((t) => (
                      <li key={t.text}>
                        <Icon name={t.icon} size={14} />
                        <span>{t.text}</span>
                      </li>
                    ))}
                  </ul>
                  <span class="tb-btn tb-btn--accent tb-btn--block tb-sect-cta">
                    {active ? 'สายปัจจุบัน' : 'ฝากตัวเป็นศิษย์'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
