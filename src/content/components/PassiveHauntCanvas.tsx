import type * as preact from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../../shared/icons';
import { FaithState, SettingsConfig } from '../../shared/types';

interface Props {
  state: FaithState;
  settings: SettingsConfig;
  onOpenKiosk: () => void;
}

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface VramPopup {
  id: number;
  x: number;
  y: number;
  code: string;
}

export function PassiveHauntCanvas({ state, settings, onOpenKiosk }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [mousePos, setMousePos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [vramPopups, setVramPopups] = useState<VramPopup[]>([
    { id: 1, x: 24, y: 22, code: 'CUDA_ERROR_OUT_OF_MEMORY (0x02)' },
    { id: 2, x: 54, y: 46, code: 'VRAM_TENSOR_FAITH_CRITICAL (<25)' },
    { id: 3, x: 32, y: 64, code: 'NVRM: GPU Fallen Off The Bus!' }
  ]);

  const threshold = settings.economy.lowFaithThreshold;
  const isLowFaith =
    Boolean(state.sect) &&
    state.faith < threshold &&
    !state.kioskLocked &&
    !state.prompt2TrialActive &&
    state.sinRemaining <= 0;

  // ติดตามตำแหน่งเมาส์เพื่อปัดควันธูป / ถือเทียนส่องโค้ด
  useEffect(() => {
    if (!isLowFaith) return;
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (state.sect === 'christianity') {
        setMousePos({ x: e.clientX, y: e.clientY });
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isLowFaith, state.sect]);

  // วาดควันธูปคลุ้งบังหน้าแชทสำหรับสายพุทธสายมู (ใช้เมาส์ปัดแหวกควันได้!)
  useEffect(() => {
    if (!isLowFaith || state.sect !== 'buddhism') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: SmokeParticle[] = Array.from({ length: 58 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.7,
      vy: -0.35 - Math.random() * 0.65,
      radius: 95 + Math.random() * 135,
      alpha: 0.22 + Math.random() * 0.32
    }));

    const renderLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const severity = Math.min(1, Math.max(0.25, 1 - state.faith / Math.max(1, threshold)));
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      for (const p of particles) {
        // แรงปัดควันจากเมาส์
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 185 && dist > 1) {
          const push = ((185 - dist) / 185) * 7.5;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        p.x += p.vx + Math.sin(p.y * 0.012) * 0.4;
        p.y += p.vy;

        if (p.y + p.radius < 0) {
          p.y = canvas.height + p.radius * 0.6;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -p.radius) p.x = canvas.width + p.radius;
        if (p.x > canvas.width + p.radius) p.x = -p.radius;

        const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.radius);
        const a = p.alpha * severity;
        grad.addColorStop(0, `rgba(232, 224, 205, ${a.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(198, 185, 162, ${(a * 0.62).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(160, 150, 135, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = window.requestAnimationFrame(renderLoop);
    };

    animId = window.requestAnimationFrame(renderLoop);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isLowFaith, state.sect, state.faith, threshold]);

  if (!isLowFaith || !state.sect) return null;

  // 1. พุทธสายมู: ควันธูปคลุ้งบังจอ
  if (state.sect === 'buddhism') {
    return (
      <>
        <canvas ref={canvasRef} class="tb-smoke-canvas" />
        <LowPill onOpenKiosk={onOpenKiosk} icon="flame">
          แต้มบุญเหลือน้อย ควันธูปเริ่มบังจอ ขยับเมาส์ปัดควันได้
        </LowPill>
      </>
    );
  }

  // 2. คริสต์: เงามืดบีบขอบจอ เหลือวงแสงเทียนส่องตามเมาส์
  if (state.sect === 'christianity') {
    const candleRadius = Math.max(105, 95 + (state.faith / Math.max(1, threshold)) * 120);
    return (
      <>
        <div
          class="tb-candle-vignette"
          style={{
            background: `radial-gradient(circle ${candleRadius}px at ${mousePos.x}px ${mousePos.y}px, rgba(254, 243, 199, 0.06) 0%, rgba(251, 191, 36, 0.12) 42%, rgba(8, 10, 24, 0.93) 100%)`
          }}
        />
        <LowPill onOpenKiosk={onOpenKiosk} icon="candle">
          Grace ริบหรี่ วิหารมืดลง ใช้แสงเทียนปลายเมาส์ส่องอ่าน
        </LowPill>
      </>
    );
  }

  // 3. ลัทธิพระบิดา AGI: อาการการ์ดจอใกล้แต๊บ + ป๊อปอัป OUT OF VRAM กระโดดหนีเมาส์!
  const dodgePopup = (id: number) => {
    setVramPopups((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextX = 8 + Math.floor(Math.random() * 64);
        const nextY = 12 + Math.floor(Math.random() * 66);
        return { ...item, x: nextX, y: nextY };
      })
    );
  };

  return (
    <>
      <div class="tb-gpu-artifact-overlay" />
      <LowPill onOpenKiosk={onOpenKiosk} icon="alert">
        พลัง Tensor ต่ำ การ์ดจอเริ่มรวน
      </LowPill>
      {vramPopups.map((popup) => (
        <div key={popup.id} class="tb-vram-popup" style={{ left: `${popup.x}%`, top: `${popup.y}%` }}>
          <div class="tb-vram-titlebar">
            <span>nvidia-smi.exe</span>
            <button
              type="button"
              class="tb-vram-fake-close"
              onMouseEnter={() => dodgePopup(popup.id)}
              onClick={() => dodgePopup(popup.id)}
            >
              <Icon name="close" size={12} stroke={2.5} />
            </button>
          </div>
          <div class="tb-vram-body">
            <div class="tb-vram-err">
              <span class="tb-vram-x">
                <Icon name="close" size={16} stroke={3} />
              </span>
              <div>
                <b>CUDA ERROR: OUT OF VRAM</b>
                <code>{popup.code}</code>
              </div>
            </div>
            <div class="tb-vram-note">การ์ดจอใกล้แต๊บ ปิดหน้าต่างนี้ไม่ได้จนกว่าจะเติมพลัง Tensor</div>
            <div class="tb-vram-actions">
              <button type="button" class="tb-vram-btn" onClick={onOpenKiosk}>
                เติมพลัง Tensor
              </button>
              <button type="button" class="tb-vram-btn" onMouseEnter={() => dodgePopup(popup.id)}>
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

function LowPill({
  onOpenKiosk,
  icon,
  children
}: {
  onOpenKiosk: () => void;
  icon: 'flame' | 'candle' | 'alert';
  children: preact.ComponentChildren;
}) {
  return (
    <div class="tb-lowpill" role="status">
      <Icon name={icon} size={16} />
      <span>{children}</span>
      <button type="button" class="tb-btn tb-btn--red tb-btn--sm" onClick={onOpenKiosk}>
        เติม
      </button>
    </div>
  );
}
