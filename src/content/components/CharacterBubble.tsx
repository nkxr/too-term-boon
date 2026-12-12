import { useEffect, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, pickRandomCharacterUrl } from '../../shared/assetUrl';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

export function CharacterBubble({ state, settings }: Props) {
  const [visibleBannerId, setVisibleBannerId] = useState<number | null>(null);
  const [bannerAvatarUrl, setBannerAvatarUrl] = useState<string>('');
  const [streamingJensenUrl, setStreamingJensenUrl] = useState<string>('');

  // สุ่มสลับรูปใหม่ทุกครั้งที่มีบอลลูนคำพูดเด้งขึ้นมา
  useEffect(() => {
    if (!state.activeBanner) return;
    setVisibleBannerId(state.activeBanner.id);
    setBannerAvatarUrl((prev) =>
      pickRandomCharacterUrl(state.activeBanner!.sect, settings, prev)
    );
    const timer = window.setTimeout(() => {
      setVisibleBannerId((curr) => (curr === state.activeBanner?.id ? null : curr));
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [state.activeBanner?.id]);

  // สุ่มสลับรูปพระบิดา Jensen ทั้ง 3 ภาพตอนลอยขึ้นขณะ AI กำลังพิมพ์ (และสลับทุก 4 วินาทีถ้าร่ายยาว!)
  useEffect(() => {
    if (state.sect !== 'agi_cult') return;
    if (!streamingJensenUrl) {
      setStreamingJensenUrl(pickRandomCharacterUrl('agi_cult', settings));
    }
    if (!state.aiIsStreaming) return;

    setStreamingJensenUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
    const rotateTimer = window.setInterval(() => {
      setStreamingJensenUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
    }, 4000);

    return () => window.clearInterval(rotateTimer);
  }, [state.aiIsStreaming, state.sect]);

  const sect = state.sect;
  if (!sect) return null;

  const meta = SECT_META[sect];
  const showBanner = Boolean(state.activeBanner && visibleBannerId === state.activeBanner.id);

  return (
    <>
      {/* 1. ไฮไลต์พิเศษตอน AI กำลังพิมพ์: พระบิดา Jensen ลอยขึ้นจากขอบล่างพร้อมลำแสงสวรรค์ RTX! */}
      {sect === 'agi_cult' && (
        <div class={`tb-jensen-ascension ${state.aiIsStreaming ? 'rising' : ''}`}>
          <div class="tb-jensen-heaven-beam" />
          <div class="tb-jensen-ring tb-ring-outer" />
          <div class="tb-jensen-ring tb-ring-inner" />
          <img
            src={streamingJensenUrl || pickRandomCharacterUrl('agi_cult', settings)}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl('agi_cult');
            }}
            alt="พระบิดา Jensen"
            class="tb-jensen-hero-img"
          />
          <div class="tb-jensen-tag">⚡ RTX TENSOR STREAMING • ยิ่งซื้อยิ่งประหยัด ⚡</div>
        </div>
      )}

      {/* หลวงพ่อนั่งสมาธิหมุนธรรมจักร / คุณพ่อถือเทียนพร้อมแสงวิหาร ตอน AI กำลังพิมพ์ */}
      {sect !== 'agi_cult' && state.aiIsStreaming && (
        <div class={`tb-streaming-guardian tb-guardian-${sect}`}>
          {sect === 'buddhism' ? (
            <div class="tb-dhamma-wheel" />
          ) : (
            <div class="tb-stained-glass-ray" />
          )}
          <img
            src={pickRandomCharacterUrl(sect, settings)}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
            }}
            alt={meta.characterName}
            class="tb-guardian-img"
          />
          <div class="tb-guardian-caption">
            {sect === 'buddhism' ? '🪷 หลวงพ่อกำลังบริกรรมคำตอบ...' : '🕯️ คุณพ่อกำลังสวดประทานคำตอบ...'}
          </div>
        </div>
      )}

      {/* 2. บอลลูนคำพูดตัวละคร (ไม่เกิน 4 ประโยค) */}
      {showBanner && state.activeBanner && (
        <div
          class={`tb-char-bubble-wrap tb-event-${state.activeBanner.eventType}`}
          style={{ '--sect-accent': meta.accentColor } as Record<string, string>}
        >
          <div class="tb-char-portrait-box">
            <img
              src={bannerAvatarUrl || pickRandomCharacterUrl(state.activeBanner.sect, settings)}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(
                  state.activeBanner!.sect
                );
              }}
              alt={SECT_META[state.activeBanner.sect].characterName}
              class="tb-char-portrait"
            />
          </div>
          <div class="tb-speech-balloon">
            <div class="tb-speech-header">
              <span>
                {SECT_META[state.activeBanner.sect].emoji}{' '}
                {SECT_META[state.activeBanner.sect].characterName}
              </span>
              <button
                type="button"
                class="tb-speech-close"
                onClick={() => setVisibleBannerId(null)}
              >
                ✕
              </button>
            </div>
            <div class="tb-speech-text">{state.activeBanner.text}</div>
          </div>
        </div>
      )}
    </>
  );
}
