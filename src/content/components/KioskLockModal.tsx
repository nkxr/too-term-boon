import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { getCharacterFallbackUrl, pickRandomCharacterUrl } from '../../shared/assetUrl';
import { Icon, IconName, KNOCK_ICON, SECT_ICON } from '../../shared/icons';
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
  const eco = settings.economy;
  const sound = settings.hardware.soundEnabled;
  const displayFaith = Math.max(0, Math.ceil(state.faith));

  const [tab, setTab] = useState<RitualTab>('knock');
  const [knockPopId, setKnockPopId] = useState(0);
  const [mantraIndex, setMantraIndex] = useState(() => Math.floor(Math.random() * 1000));
  const [typedMantra, setTypedMantra] = useState('');
  const [toast, setToast] = useState('');
  const [holdingPray, setHoldingPray] = useState(false);
  const [chantStep, setChantStep] = useState(0);
  const [chantBeat, setChantBeat] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState(() => pickRandomCharacterUrl(sect, settings));
  const holdRef = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    setAvatarUrl((prev) => pickRandomCharacterUrl(sect, settings, prev));
  }, [sect]);

  const mantras = useMemo(() => {
    const list = settings.mantras[sect];
    return list && list.length > 0 ? list : ['นะโม โค้ดไม่พัง สาธุ'];
  }, [sect, settings.mantras]);
  const targetMantra = mantras[mantraIndex % mantras.length];

  const chants = useMemo(() => {
    const list = settings.karaokeChants[sect];
    return list && list.length > 0 ? list : ['สาธุ สาธุ สาธุ'];
  }, [sect, settings.karaokeChants]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  };

  const doKnock = () => {
    playSectKnock(sect, sound);
    setKnockPopId((n) => {
      const next = n + 1;
      if (sect === 'agi_cult' && next % 3 === 0) {
        setAvatarUrl((prev) => pickRandomCharacterUrl('agi_cult', settings, prev));
      }
      return next;
    });
    adjustFaith(eco.knockReward);
  };

  // Spacebar = เคาะ, ปุ่ม 1 2 3 = สลับเมนู (เหมือนกดปุ่มบนตู้จริง)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const path = e.composedPath();
      const typing = path.some((n) => n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement);
      if (typing) return;
      if (e.code === 'Space' && tab === 'knock') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) doKnock();
        return;
      }
      const map: Record<string, RitualTab> = { Digit1: 'knock', Digit2: 'mantra', Digit3: 'chant' };
      if (map[e.code]) {
        e.preventDefault();
        e.stopPropagation();
        setTab(map[e.code]);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [tab, sect, eco.knockReward, sound]);

  // พนมมือค้างแบบไม่ใช้กล้อง
  useEffect(() => {
    if (!holdingPray) return;
    const perTick = eco.cameraPrayPerSecond / 4;
    holdRef.current = window.setInterval(() => {
      adjustFaith(perTick, { lastPrayHeartbeat: Date.now(), isPrayingNow: true });
    }, 250);
    return () => {
      if (holdRef.current) window.clearInterval(holdRef.current);
      holdRef.current = null;
      patchState({ isPrayingNow: false });
    };
  }, [holdingPray, eco.cameraPrayPerSecond]);

  const handleMantraInput = async (val: string) => {
    setTypedMantra(val);
    if (val.trim() === targetMantra.trim()) {
      playDivineSuccess(sound);
      await adjustFaith(eco.mantraTypingReward);
      setTypedMantra('');
      setMantraIndex((i) => i + 1);
      showToast(`สาธุ รับ +${eco.mantraTypingReward} ${meta.unit}`);
    }
  };

  // กับดัก: ก๊อปวางบทสวด = ฟ้าผ่า ต้องไล่คลิกไถ่บาป
  const handleMantraPaste = async (e: ClipboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTypedMantra('');
    playSinPunishmentSound(sect, sound);
    const count = eco.sinClickTargetCount;
    await patchState({
      sinRemaining: count,
      sinTotal: count,
      sinTriggerId: Date.now(),
      lastSinWordFound: 'ก๊อปวางบทสวด',
      kioskLocked: false
    });
    await triggerBanner('บังอาจใช้ Ctrl+V ก๊อปวางบทสวดรึ! ศรัทธามักง่ายต้องโดนฟ้าผ่า ไปไถ่บาปเดี๋ยวนี้', 'onSin', sect);
    onClose();
  };

  const handleTapChant = async () => {
    playSectKnock(sect, sound);
    const nextBeat = chantBeat + 1;
    if (nextBeat < 3) {
      setChantBeat(nextBeat);
      return;
    }
    setChantBeat(0);
    if (chantStep + 1 < chants.length) {
      setChantStep(chantStep + 1);
    } else {
      playDivineSuccess(sound);
      await adjustFaith(eco.micChantReward);
      setChantStep(0);
      showToast(`สวดครบทุกวรรค รับ +${eco.micChantReward} ${meta.unit}`);
    }
  };

  const handleUnlockAndClose = async () => {
    if (displayFaith <= 0) return;
    playKioskCoin(sound);
    await patchState({ kioskLocked: false });
    onClose();
  };

  const menu: { id: RitualTab; key: string; icon: IconName; title: string; reward: string }[] = [
    { id: 'knock', key: '1', icon: 'mallet', title: 'เคาะ', reward: `+${eco.knockReward} ต่อครั้ง` },
    {
      id: 'mantra',
      key: '2',
      icon: 'keyboard',
      title: 'พิมพ์บทสวด',
      reward: `+${eco.mantraTypingReward} ต่อบท`
    },
    { id: 'chant', key: '3', icon: 'pray', title: 'พนมมือ / สวด', reward: `+${eco.micChantReward} ต่อบท` }
  ];

  const isEmpty = displayFaith <= 0;

  return (
    <div class="tb-backdrop" onKeyDown={(e) => e.stopPropagation()} onKeyUp={(e) => e.stopPropagation()}>
      <div class={`tb-cabinet tb-sect-${sect}`} role="dialog" aria-label="ตู้เติมบุญ">
        <div class="tb-casing tb-cabinet-head">
          <div class="tb-brand">
            <span class="tb-brand-mark">
              <Icon name="kiosk" size={17} />
            </span>
            <div>
              <div>ตู้เติมบุญ AI</div>
              <div class="tb-brand-sub">เติมได้ทุกโมเดล ค่าธรรมเนียม 0 บาท</div>
            </div>
          </div>
          {!isHardLocked && !isEmpty && (
            <button
              type="button"
              class="tb-btn tb-btn--sm tb-btn--icon"
              title="ปิดตู้"
              onClick={handleUnlockAndClose}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>

        <div class="tb-cabinet-body">
          <div class="tb-kiosk-screenrow">
            <div class="tb-kiosk-window">
              <img
                src={avatarUrl}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = getCharacterFallbackUrl(sect);
                }}
                alt={meta.characterName}
              />
            </div>
            <div class="tb-lcd tb-kiosk-lcd">
              <div class="tb-kiosk-lcd-top">
                <span>
                  <Icon name={SECT_ICON[sect]} size={13} /> {meta.templeName}
                </span>
                <span>ยอดคงเหลือ</span>
              </div>
              <div class="tb-kiosk-lcd-num">
                <span class="tb-seg" data-ghost="8888">
                  <span>{displayFaith > 9999 ? '9999' : displayFaith}</span>
                </span>
                <span class="tb-kiosk-lcd-unit">{meta.unit}</span>
              </div>
              <div class={`tb-kiosk-lcd-msg ${isEmpty ? 'is-blink' : ''}`}>
                {isEmpty
                  ? `${meta.unit}หมด ช่องแชทถูกล็อก ทำพิธีด้านล่างเพื่อเติม`
                  : 'มียอดพร้อมใช้ เติมตุนต่อ หรือกลับไปแชทได้เลย'}
              </div>
            </div>
          </div>

          <div class="tb-kiosk-menu" role="tablist">
            {menu.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={tab === m.id}
                class={`tb-kiosk-menubtn ${tab === m.id ? 'is-active' : ''}`}
                onClick={() => setTab(m.id)}
              >
                <span class="tb-kiosk-menukey">{m.key}</span>
                <Icon name={m.icon} size={18} />
                <span class="tb-kiosk-menutext">
                  <b>{m.title}</b>
                  <small>{m.reward}</small>
                </span>
              </button>
            ))}
          </div>

          <div class="tb-kiosk-stage">
            {tab === 'knock' && (
              <div class="tb-ritual tb-ritual--knock">
                <button type="button" class="tb-knock-pad" onClick={doKnock}>
                  <Icon name={KNOCK_ICON[sect]} size={40} stroke={1.8} />
                  <span class="tb-knock-title">{meta.knockLabel}</span>
                  <span class="tb-knock-sub">
                    +{eco.knockReward} {meta.unit} ต่อครั้ง
                  </span>
                  {knockPopId > 0 && (
                    <span key={knockPopId} class="tb-knock-pop">
                      +{eco.knockReward}
                    </span>
                  )}
                </button>
                <div class="tb-hint">
                  {meta.knockSubLabel} <span class="tb-kbd">Space</span>
                </div>
              </div>
            )}

            {tab === 'mantra' && (
              <div class="tb-ritual tb-ritual--mantra">
                <div class="tb-label">พิมพ์ให้ตรงทุกตัวอักษร ห้ามก๊อปวาง</div>
                <div class="tb-mantra-target" onCopy={(e) => e.preventDefault()}>
                  {targetMantra.split('').map((ch, idx) => {
                    let cls = 'is-pending';
                    if (idx < typedMantra.length) cls = typedMantra[idx] === ch ? 'is-ok' : 'is-err';
                    return (
                      <span key={idx} class={cls}>
                        {ch}
                      </span>
                    );
                  })}
                </div>
                <input
                  type="text"
                  class="tb-field"
                  value={typedMantra}
                  placeholder="ตั้งจิตแล้วพิมพ์บทสวดตรงนี้"
                  onInput={(e) => handleMantraInput((e.target as HTMLInputElement).value)}
                  onPaste={handleMantraPaste}
                  autoFocus
                />
                <div class="tb-hint">
                  <Icon name="alert" size={14} /> แอบกด <span class="tb-kbd">Ctrl</span> +{' '}
                  <span class="tb-kbd">V</span> โดนฟ้าผ่าทันที
                </div>
              </div>
            )}

            {tab === 'chant' && (
              <div class="tb-ritual tb-ritual--chant">
                <div class="tb-chant-card">
                  <div class="tb-label">
                    วรรคที่ {chantStep + 1} จาก {chants.length}
                  </div>
                  <div class="tb-chant-verse">{chants[chantStep]}</div>
                  <div class="tb-chant-beats">
                    {[0, 1, 2].map((b) => (
                      <i key={b} class={chantBeat > b ? 'on' : ''} />
                    ))}
                  </div>
                </div>
                <div class="tb-chant-actions">
                  <button type="button" class="tb-btn tb-btn--accent" onClick={handleTapChant}>
                    <Icon name="mallet" size={17} />
                    เคาะจังหวะสวด {chantBeat}/3
                  </button>
                  <button
                    type="button"
                    class={`tb-btn ${holdingPray ? 'tb-btn--gold is-down' : ''}`}
                    onPointerDown={() => setHoldingPray(true)}
                    onPointerUp={() => setHoldingPray(false)}
                    onPointerLeave={() => setHoldingPray(false)}
                    onPointerCancel={() => setHoldingPray(false)}
                  >
                    <Icon name="pray" size={17} />
                    {holdingPray ? `รับพร +${eco.cameraPrayPerSecond}/วิ` : 'กดค้างเพื่อพนมมือ'}
                  </button>
                </div>
                {settings.hardware.enableCamera && (
                  <div class="tb-hint">
                    <Icon name="camera" size={14} /> ถ้าเปิดกระจกกล้องอยู่ พนมมือจริง (+{eco.cameraPrayPerSecond}/วิ)
                    หรือชูขวดน้ำแดงค้างไว้ (+{eco.redOfferingReward}) ได้เลย
                  </div>
                )}
              </div>
            )}

            {toast && (
              <div class="tb-toast" key={toast}>
                <Icon name="check" size={16} /> {toast}
              </div>
            )}
          </div>
        </div>

        <div class="tb-cabinet-foot">
          <div class="tb-coinslot" aria-hidden="true" />
          <button
            type="button"
            class={`tb-btn tb-btn--lg tb-btn--block ${isEmpty ? '' : 'tb-btn--red'}`}
            disabled={isEmpty}
            onClick={handleUnlockAndClose}
          >
            <Icon name={isEmpty ? 'lock' : 'unlock'} size={19} />
            {isEmpty
              ? `เติม${meta.unit}ให้มากกว่า 0 ก่อนปลดล็อก`
              : `ปลดล็อก กลับไปแชทต่อ (${displayFaith} ${meta.unit})`}
          </button>
        </div>
      </div>
    </div>
  );
}
