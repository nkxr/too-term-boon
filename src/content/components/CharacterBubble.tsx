import { useEffect, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, pickRandomCharacterUrl } from '../../shared/assetUrl';
import { Icon } from '../../shared/icons';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

const EVENT_TITLE: Record<string, string> = {
  onSend: 'รับคำขอแล้ว',
  onStreaming: 'กำลังประมวลผล',
  onFinish: 'ทำรายการสำเร็จ',
  onLowFaith: 'ยอดไม่พอ',
  onSin: 'ตรวจพบวจีกรรม'
};

function timeStamp(id: number): string {
  const d = new Date(Math.floor(id));
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** สลิปใบเสร็จคำพูดตัวละคร พิมพ์ออกมาจากตู้ (อยู่เหนือป้ายตู้บุญ) */
export function ReceiptBubble({ state, settings }: Props) {
  const [visibleBannerId, setVisibleBannerId] = useState<number | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>('');

  useEffect(() => {
    if (!state.activeBanner) return;
    // ไม่โชว์สลิปเก่าที่ค้างอยู่ตอนเพิ่งเปิดหน้าเว็บ
    if (Date.now() - state.activeBanner.id > 9000) return;
    setVisibleBannerId(state.activeBanner.id);
    setAvatarUrl((prev) => pickRandomCharacterUrl(state.activeBanner!.sect, settings, prev));
    const timer = window.setTimeout(() => {
      setVisibleBannerId((curr) => (curr === state.activeBanner?.id ? null : curr));
    }, 7500);
    return () => window.clearTimeout(timer);
  }, [state.activeBanner?.id]);

  const banner = state.activeBanner;
  if (!banner || visibleBannerId !== banner.id) return null;
  const meta = SECT_META[banner.sect];
  const balance = Math.max(0, Math.ceil(state.faith));

  return (
    <div class={`tb-receipt tb-sect-${banner.sect} tb-receipt--${banner.eventType}`} key={banner.id}>
      <div class="tb-receipt-paper">
        <div class="tb-receipt-top">
          <span>ตู้เติมบุญ AI</span>
          <span>{timeStamp(banner.id)}</span>
          <button type="button" class="tb-receipt-close" title="ปิด" onClick={() => setVisibleBannerId(null)}>
            <Icon name="close" size={14} />
          </button>
        </div>
        <div class="tb-receipt-who">
          <img
            class="tb-receipt-avatar"
            src={avatarUrl || pickRandomCharacterUrl(banner.sect, settings)}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(banner.sect);
            }}
            alt=""
          />
          <div>
            <div class="tb-receipt-name">{meta.characterName}</div>
            <div class="tb-receipt-kind">{EVENT_TITLE[banner.eventType] || ''}</div>
          </div>
        </div>
        <p class="tb-receipt-text">{banner.text}</p>
        <div class="tb-receipt-foot">
          <span>คงเหลือ</span>
          <span>
            {balance} {meta.unit}
          </span>
        </div>
      </div>
    </div>
  );
}

/** ตัวละครนั่งประจำตู้ตอน AI กำลังตอบ (พุทธ / คริสต์) */
export function StreamingGuardian({ state, settings }: Props) {
  const sect = state.sect;
  if (!sect || sect === 'agi_cult' || !state.aiIsStreaming) return null;
  const meta = SECT_META[sect];
  return (
    <div class={`tb-guardian tb-sect-${sect}`}>
      <div class={`tb-guardian-ring tb-guardian-ring--${sect}`} />
      <img
        class="tb-guardian-img"
        src={pickRandomCharacterUrl(sect, settings)}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
        }}
        alt={meta.characterName}
      />
      <span class="tb-guardian-cap">{sect === 'buddhism' ? 'หลวงพ่อกำลังบริกรรม' : 'คุณพ่อกำลังสวด'}</span>
    </div>
  );
}

/** ไฮไลต์สาย AGI: พระบิดาลอยขึ้นจากขอบล่างตลอดเวลาที่ AI กำลังพิมพ์ */
export function JensenAscension({ state, settings }: Props) {
  const [url, setUrl] = useState<string>('');

  useEffect(() => {
    if (state.sect !== 'agi_cult') return;
    if (!url) setUrl(pickRandomCharacterUrl('agi_cult', settings));
    if (!state.aiIsStreaming) return;
    setUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
    const t = window.setInterval(() => {
      setUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
    }, 4000);
    return () => window.clearInterval(t);
  }, [state.aiIsStreaming, state.sect]);

  if (state.sect !== 'agi_cult') return null;

  return (
    <div class={`tb-ascension ${state.aiIsStreaming ? 'is-rising' : ''}`} aria-hidden="true">
      <div class="tb-ascension-beam" />
      <div class="tb-ascension-ring tb-ascension-ring--outer" />
      <div class="tb-ascension-ring tb-ascension-ring--inner" />
      <img
        class="tb-ascension-img"
        src={url || pickRandomCharacterUrl('agi_cult', settings)}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl('agi_cult');
        }}
        alt=""
      />
      <div class="tb-ascension-tag">
        <b>RTX ON</b>
        <span>ยิ่งซื้อยิ่งประหยัด</span>
      </div>
    </div>
  );
}
