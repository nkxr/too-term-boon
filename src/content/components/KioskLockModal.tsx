import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, pickRandomCharacterUrl } from '../../shared/assetUrl';
import {
  playDivineSuccess,
  playKioskCoin,
  playSectKnock,
  playSinPunishmentSound
} from '../../shared/soundSynth';
import { adjustFaith, patchState, triggerBanner } from '../../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
  isHardLocked: boolean;
  onClose: () => void;
}

type RitualTab = 'knock' | 'mantra' | 'chant';

export function KioskLockModal({ state, settings, isHardLocked, onClose }: Props) {
  const sect: SectType = state.sect || 'buddhism';
  const meta = SECT_META[sect];
  const displayFaith = Math.max(0, Math.ceil(state.faith));

  const [tab, setTab] = useState<RitualTab>('knock');
  const [knockPopId, setKnockPopId] = useState(0);
  const [mantraIndex, setMantraIndex] = useState(0);
  const [typedMantra, setTypedMantra] = useState('');
  const [mantraMsg, setMantraMsg] = useState('');
  const [holdingPray, setHoldingPray] = useState(false);
  const [chantStep, setChantStep] = useState(0);
  const [chantBeatProgress, setChantBeatProgress] = useState(0);
  const [kioskAvatarUrl, setKioskAvatarUrl] = useState(() =>
    pickRandomCharacterUrl(sect, settings)
  );
  const holdRef = useRef<number | null>(null);

  useEffect(() => {
    setKioskAvatarUrl((prev) => pickRandomCharacterUrl(sect, settings, prev));
  }, [sect]);

  const mantras = useMemo(() => {
    const list = settings.mantras[sect];
    return list && list.length > 0 ? list : ['นะโม โค้ดไม่พัง สาธุ'];
  }, [sect, settings.mantras]);

  const targetMantra = mantras[mantraIndex % mantras.length];

  const chants = useMemo(() => {
    const list = settings.karaokeChants[sect];
    return list && list.length > 0 ? list : ['สาธุ สาธุ สาธุ!'];
  }, [sect, settings.karaokeChants]);

  const doKnock = () => {
    playSectKnock(sect, settings.hardware.soundEnabled);
    setKnockPopId((n) => {
      const next = n + 1;
      if (sect === 'agi_cult' && next % 3 === 0) {
        setKioskAvatarUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
      }
      return next;
    });
    adjustFaith(settings.economy.knockReward);
  };

  // รองรับกด Spacebar รัวเพื่อเคาะเติมบุญในแท็บเคาะ
  useEffect(() => {
    if (tab !== 'knock') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        e.stopPropagation();
        doKnock();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [tab, sect, settings.economy.knockReward, settings.hardware.soundEnabled]);

  // ปุ่มพนมมือค้างแบบไร้กล้อง
  useEffect(() => {
    if (!holdingPray) {
      if (holdRef.current) {
        window.clearInterval(holdRef.current);
        holdRef.current = null;
      }
      return;
    }
    const perTick = settings.economy.cameraPrayPerSecond / 4;
    holdRef.current = window.setInterval(() => {
      adjustFaith(perTick, {
        lastPrayHeartbeat: Date.now(),
        isPrayingNow: true
      });
    }, 250);

    return () => {
      if (holdRef.current) {
        window.clearInterval(holdRef.current);
        holdRef.current = null;
      }
      patchState({ isPrayingNow: false });
    };
  }, [holdingPray, settings.economy.cameraPrayPerSecond]);

  const handleMantraInput = async (val: string) => {
    setTypedMantra(val);
    if (val.trim() === targetMantra.trim()) {
      playDivineSuccess(settings.hardware.soundEnabled);
      await adjustFaith(settings.economy.mantraTypingReward);
      setTypedMantra('');
      setMantraIndex((i) => i + 1);
      setMantraMsg(`✨ สาธุ! รับทันที +${settings.economy.mantraTypingReward} ${meta.unit}!`);
      window.setTimeout(() => setMantraMsg(''), 2500);
    }
  };

  // กับดักห้ามก๊อปวาง Ctrl+V! ก๊อปวางปุ๊บโดนฟ้าผ่า + เสกของเด้งหนีเมาส์ทันที!
  const handleMantraPaste = async (e: ClipboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTypedMantra('');
    playSinPunishmentSound(sect, settings.hardware.soundEnabled);
    const count = settings.economy.sinClickTargetCount;
    await patchState({
      sinRemaining: count,
      sinTotal: count,
      sinTriggerId: Date.now(),
      lastSinWordFound: 'แอบกด Ctrl+V ก๊อปวางบทสวด!',
      kioskLocked: false
    });
    await triggerBanner(
      'บังอาจใช้ Ctrl+V ก๊อปวางบทสวดรึ! ศรัทธามักง่ายต้องโดนฟ้าผ่าไถ่บาปเดี๋ยวนี้!',
      'onSin',
      sect
    );
    onClose();
  };

  const handleTapChantRhythm = async () => {
    playSectKnock(sect, settings.hardware.soundEnabled);
    const nextBeat = chantBeatProgress + 1;
    if (nextBeat < 3) {
      setChantBeatProgress(nextBeat);
      return;
    }
    setChantBeatProgress(0);
    if (chantStep + 1 < chants.length) {
      setChantStep(chantStep + 1);
    } else {
      // ครบทุกวรรค!
      playDivineSuccess(settings.hardware.soundEnabled);
      await adjustFaith(settings.economy.micChantReward);
      setChantStep(0);
      setMantraMsg(`🎶 สวดครบทุกวรรค! รับโบนัสใหญ่ +${settings.economy.micChantReward} ${meta.unit}!`);
      window.setTimeout(() => setMantraMsg(''), 2800);
    }
  };

  const handleUnlockAndClose = async () => {
    if (displayFaith <= 0) return;
    playKioskCoin(settings.hardware.soundEnabled);
    await patchState({ kioskLocked: false });
    onClose();
  };

  return (
    <div
      class="tb-backdrop"
      onKeyDown={(e) => e.stopPropagation()}
      onKeyUp={(e) => e.stopPropagation()}
    >
      <div
        class="tb-modal tb-kiosk-cabinet"
        style={{ '--sect-accent': meta.accentColor } as Record<string, string>}
      >
        {/* Top Kiosk Header Banner */}
        <div class="tb-kiosk-banner">
          <div class="tb-kiosk-brand">
            <span class="tb-kiosk-logo">🏧 ตู้เติมบุญ AI</span>
            <span class="tb-kiosk-slogan">เติมง่าย ได้ทุกโมเดล • ค่าธรรมเนียม 0 บาท</span>
          </div>
          {!isHardLocked && displayFaith > 0 && (
            <button type="button" class="tb-close-x" onClick={handleUnlockAndClose}>
              ✕
            </button>
          )}
        </div>

        {/* Status Screen */}
        <div class="tb-kiosk-screen">
          <img
            src={kioskAvatarUrl}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
            }}
            alt={meta.characterName}
            class="tb-kiosk-char"
          />
          <div class="tb-kiosk-screen-info">
            <div class="tb-kiosk-temple">
              {meta.emoji} {meta.templeName}
            </div>
            <div class="tb-kiosk-balance">
              ยอดคงเหลือ: <strong>{displayFaith}</strong> {meta.unit}
            </div>
            <div class="tb-kiosk-alert">
              {displayFaith <= 0
                ? `⛔ ${meta.unit}หมดเกลี้ยง! กรุณาทำพิธีเติม${meta.unit}ด้านล่างเพื่อปลดล็อกช่องแชท`
                : `✅ มี${meta.unit}พร้อมใช้งานแล้ว เติมตุนเพิ่มหรือกดกลับไปแชทต่อได้เลย`}
            </div>
          </div>
        </div>

        {/* Ritual Mode Tabs */}
        <div class="tb-kiosk-tabs">
          <button
            type="button"
            class={`tb-tab-btn ${tab === 'knock' ? 'active' : ''}`}
            onClick={() => setTab('knock')}
          >
            🥁 เคาะเติมบุญ (+{settings.economy.knockReward})
          </button>
          <button
            type="button"
            class={`tb-tab-btn ${tab === 'mantra' ? 'active' : ''}`}
            onClick={() => setTab('mantra')}
          >
            ⌨️ พิมพ์บทสวด (+{settings.economy.mantraTypingReward})
          </button>
          <button
            type="button"
            class={`tb-tab-btn ${tab === 'chant' ? 'active' : ''}`}
            onClick={() => setTab('chant')}
          >
            🙏 พนมมือ / สวดจังหวะ (+{settings.economy.micChantReward})
          </button>
        </div>

        {/* Ritual Body */}
        <div class="tb-kiosk-body">
          {tab === 'knock' && (
            <div class="tb-ritual-knock">
              <button type="button" class="tb-giant-knock-btn" onClick={doKnock}>
                <span class="tb-knock-emoji">
                  {sect === 'buddhism' ? '🐟' : sect === 'christianity' ? '🔔' : '🧥'}
                </span>
                <span class="tb-knock-title">{meta.knockLabel}</span>
                <span class="tb-knock-reward">+{settings.economy.knockReward} {meta.unit} / ครั้ง</span>
                {knockPopId > 0 && (
                  <span key={knockPopId} class="tb-floating-plus">
                    +{settings.economy.knockReward}!
                  </span>
                )}
              </button>
              <div class="tb-hint">{meta.knockSubLabel}</div>
            </div>
          )}

          {tab === 'mantra' && (
            <div class="tb-ritual-mantra">
              <div class="tb-mantra-label">
                พิมพ์บทสวดด้านล่างให้ตรงทุกตัวอักษร (⚠️ ห้ามกด Ctrl+V ก๊อปวางเด็ดขาด!):
              </div>
              <div class="tb-mantra-target" onCopy={(e) => e.preventDefault()}>
                {targetMantra.split('').map((ch, idx) => {
                  let cls = 'tb-char-pending';
                  if (idx < typedMantra.length) {
                    cls = typedMantra[idx] === ch ? 'tb-char-ok' : 'tb-char-err';
                  }
                  return (
                    <span key={idx} class={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>
              <input
                type="text"
                class="tb-mantra-input"
                value={typedMantra}
                placeholder="ตั้งจิตอธิษฐานแล้วพิมพ์บทสวดที่นี่..."
                onInput={(e) => handleMantraInput((e.target as HTMLInputElement).value)}
                onPaste={handleMantraPaste}
                autoFocus
              />
              <div class="tb-hint">
                พิมพ์จบรับทันที +{settings.economy.mantraTypingReward} {meta.unit} • แอบก๊อปวาง = ฟ้าผ่าทันที!
              </div>
            </div>
          )}

          {tab === 'chant' && (
            <div class="tb-ritual-chant">
              <div class="tb-chant-verse-box">
                <div class="tb-chant-step">
                  บทสวดวรรคที่ {chantStep + 1} / {chants.length}
                </div>
                <div class="tb-chant-verse">“{chants[chantStep]}”</div>
                <div class="tb-chant-dots">
                  {[0, 1, 2].map((b) => (
                    <span key={b} class={`tb-beat-dot ${chantBeatProgress > b ? 'lit' : ''}`} />
                  ))}
                </div>
              </div>

              <div class="tb-chant-btn-row">
                <button
                  type="button"
                  class="tb-chant-tap-btn"
                  onClick={handleTapChantRhythm}
                >
                  🎵 เคาะจังหวะสวด ({chantBeatProgress}/3) • จบบท +{settings.economy.micChantReward}
                </button>

                <button
                  type="button"
                  class={`tb-pray-hold-btn ${holdingPray ? 'holding' : ''}`}
                  onPointerDown={() => setHoldingPray(true)}
                  onPointerUp={() => setHoldingPray(false)}
                  onPointerLeave={() => setHoldingPray(false)}
                  onPointerCancel={() => setHoldingPray(false)}
                >
                  🙏 {holdingPray ? `กำลังรับพร +${settings.economy.cameraPrayPerSecond}/วิ...` : 'กดคลิกค้างพนมมือ'}
                </button>
              </div>
              <div class="tb-hint">
                💡 หากเปิดกระจกกล้องมุมจออยู่ สามารถพนมมือจริงหน้ากล้อง (+{settings.economy.cameraPrayPerSecond}/วิ) ชูขวดน้ำแดง (+{settings.economy.redOfferingReward}) หรือเปิดไมค์สวดเสียงก้องวิหารได้เลย!
              </div>
            </div>
          )}

          {mantraMsg && <div class="tb-success-toast">{mantraMsg}</div>}
        </div>

        {/* Footer Unlock Button */}
        <div class="tb-kiosk-footer">
          <button
            type="button"
            class="tb-unlock-btn"
            disabled={displayFaith <= 0}
            onClick={handleUnlockAndClose}
          >
            {displayFaith > 0
              ? `🔓 มี ${displayFaith} ${meta.unit} แล้ว • ปลดล็อกกลับไปแชทต่อ!`
              : `🔒 กรุณาเติม${meta.unit}ให้มากกว่า 0 ก่อนปลดล็อก`}
          </button>
        </div>
      </div>
    </div>
  );
}
