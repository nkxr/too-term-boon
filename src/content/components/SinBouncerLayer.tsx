import { useEffect, useRef, useState } from 'preact/hooks';
import { SECT_META } from '../../shared/defaults';
import { getSinTargetAssetUrl } from '../../shared/assetUrl';
import { Icon } from '../../shared/icons';
import { playDivineSuccess, playSectKnock } from '../../shared/soundSynth';
import { patchState, triggerBanner } from '../../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
}

interface BouncerEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
}

const TARGET_SIZE = 74;

export function SinBouncerLayer({ state, settings }: Props) {
  const [flashActive, setFlashActive] = useState(false);
  const [entities, setEntities] = useState<BouncerEntity[]>([]);
  const entitiesRef = useRef<BouncerEntity[]>([]);
  const mouseRef = useRef({ x: -999, y: -999 });

  const sect: SectType = state.sect || 'buddhism';
  const meta = SECT_META[sect];

  // เอฟเฟกต์ฟ้าผ่าเต็มหน้าจอทุกครั้งที่มี sinTriggerId ใหม่
  useEffect(() => {
    if (!state.sinTriggerId || state.sinRemaining <= 0) return;
    setFlashActive(true);
    const t = window.setTimeout(() => setFlashActive(false), 680);

    // เสกไอเทมเด้งหนีเมาส์ 4 ชิ้นวิ่งพร้อมกันแบบโลโก้ DVD ให้ไล่คลิกจนครบจำนวน sinRemaining
    const spawned: BouncerEntity[] = Array.from({ length: Math.min(4, state.sinRemaining) }, (_, i) => ({
      id: Date.now() + i,
      x: 90 + Math.random() * Math.max(200, window.innerWidth - 260),
      y: 110 + Math.random() * Math.max(180, window.innerHeight - 280),
      vx: (Math.random() > 0.5 ? 1 : -1) * (3.1 + Math.random() * 1.6),
      vy: (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 1.5),
      hue: i * 45
    }));
    entitiesRef.current = spawned;
    setEntities(spawned);

    return () => window.clearTimeout(t);
  }, [state.sinTriggerId]);

  useEffect(() => {
    if (state.sinRemaining <= 0) {
      entitiesRef.current = [];
      setEntities([]);
      return;
    }

    // กรณีรีเฟรชหน้าแล้วยังติดสถานะบาปค้างอยู่
    if (entitiesRef.current.length === 0) {
      const spawned: BouncerEntity[] = Array.from({ length: Math.min(4, state.sinRemaining) }, (_, i) => ({
        id: Date.now() + i,
        x: 120 + i * 110,
        y: 160 + i * 70,
        vx: (i % 2 === 0 ? 1 : -1) * 3.4,
        vy: (i % 2 === 0 ? -1 : 1) * 2.9,
        hue: i * 50
      }));
      entitiesRef.current = spawned;
      setEntities(spawned);
    }

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let rafId = 0;
    const step = () => {
      const maxW = Math.max(200, window.innerWidth - TARGET_SIZE - 12);
      const maxH = Math.max(200, window.innerHeight - TARGET_SIZE - 12);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      const updated = entitiesRef.current.map((ent) => {
        let { x, y, vx, vy, hue } = ent;

        // เบี่ยงหนีเล็กน้อยเวลาเมาส์พุ่งเข้าใกล้ (พอให้กวนแต่ยังคลิกทัน!)
        const cx = x + TARGET_SIZE / 2;
        const cy = y + TARGET_SIZE / 2;
        const dx = cx - mx;
        const dy = cy - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          vx += (dx / dist) * 0.42;
          vy += (dy / dist) * 0.42;
          const speed = Math.hypot(vx, vy);
          if (speed > 6.8) {
            vx = (vx / speed) * 6.8;
            vy = (vy / speed) * 6.8;
          }
        }

        x += vx;
        y += vy;

        if (x <= 12) {
          x = 12;
          vx = Math.abs(vx);
          hue = (hue + 55) % 360;
        } else if (x >= maxW) {
          x = maxW;
          vx = -Math.abs(vx);
          hue = (hue + 55) % 360;
        }

        if (y <= 68) {
          y = 68;
          vy = Math.abs(vy);
          hue = (hue + 55) % 360;
        } else if (y >= maxH) {
          y = maxH;
          vy = -Math.abs(vy);
          hue = (hue + 55) % 360;
        }

        return { ...ent, x, y, vx, vy, hue };
      });

      entitiesRef.current = updated;
      setEntities(updated);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [state.sinRemaining > 0]);

  if (state.sinRemaining <= 0 && !flashActive) return null;

  const handleHitTarget = async (entId: number) => {
    playSectKnock(sect, settings.hardware.soundEnabled);
    const nextRemaining = Math.max(0, state.sinRemaining - 1);

    // สุ่มดีดตำแหน่งตัวที่โดนเคาะไปจุดใหม่ถ้ายังเหลือจำนวนมากกว่าตัวที่มีบนจอ
    if (nextRemaining >= entitiesRef.current.length) {
      entitiesRef.current = entitiesRef.current.map((item) =>
        item.id === entId
          ? {
              ...item,
              x: 60 + Math.random() * Math.max(180, window.innerWidth - 200),
              y: 90 + Math.random() * Math.max(180, window.innerHeight - 220),
              vx: -item.vx * 1.06,
              vy: item.vy * 1.06
            }
          : item
      );
    } else {
      entitiesRef.current = entitiesRef.current.filter((item) => item.id !== entId);
    }
    setEntities([...entitiesRef.current]);

    if (nextRemaining === 0) {
      playDivineSuccess(settings.hardware.soundEnabled);
      await patchState({
        sinRemaining: 0,
        sinPardonedOnce: true
      });
      await triggerBanner('ไถ่บาปครบแล้ว ปลดล็อกช่องแชทให้ แก้คำพูดหรือกดส่งต่อได้เลย', 'onSend', sect);
    } else {
      await patchState({ sinRemaining: nextRemaining });
    }
  };

  const assetUrl = getSinTargetAssetUrl(sect);

  return (
    <div class="tb-sin-layer">
      {flashActive && (
        <div class={`tb-lightning-flash tb-flash-${sect}`}>
          <svg viewBox="0 0 200 600" class="tb-lightning-bolt">
            <polyline
              points="115,0 65,210 125,215 50,420 110,425 35,600"
              fill="none"
              stroke="#fff6d0"
              stroke-width="10"
            />
          </svg>
        </div>
      )}

      {state.sinRemaining > 0 && (
        <>
          <div class={`tb-sin-banner tb-sect-${sect}`} role="alert">
            <div class="tb-casing tb-sin-head">
              <Icon name="bolt" size={17} />
              <span>ตรวจพบวจีกรรม</span>
              <span class="tb-chip">{state.lastSinWordFound || 'คำต้องห้าม'}</span>
            </div>
            <div class="tb-sin-body">
              <div>
                ไล่คลิก<b>{meta.sinTargetName}</b>ที่เด้งหนีให้ครบ ข้อความเดิมยังอยู่ในช่องแชท
              </div>
              <div class="tb-lcd tb-sin-lcd">
                <span class="tb-seg" data-ghost="88">
                  <span>{state.sinRemaining}</span>
                </span>
              </div>
            </div>
          </div>

          {entities.map((ent) => (
            <button
              key={ent.id}
              type="button"
              class="tb-bouncer"
              style={{
                transform: `translate3d(${ent.x}px, ${ent.y}px, 0) rotate(${(ent.hue % 40) - 20}deg)`
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleHitTarget(ent.id);
              }}
            >
              <img src={assetUrl} alt={meta.sinTargetName} class="tb-bouncer-img" draggable={false} />
            </button>
          ))}
        </>
      )}
    </div>
  );
}
