export const OVERLAY_CSS = `
:host {
  all: initial;
  font-family: 'Segoe UI', Tahoma, 'Noto Sans Thai', sans-serif;
  color: #f8fafc;
}

* {
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, 'Noto Sans Thai', sans-serif;
}

.tb-root {
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  pointer-events: none;
  overflow: hidden;
}

/* --- Mini Kiosk Corner Widget --- */
.tb-mini-kiosk {
  position: fixed;
  top: 66px;
  right: 16px;
  width: 220px;
  background: linear-gradient(160deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.96));
  border: 2px solid var(--sect-accent, #f97316);
  border-radius: 16px;
  padding: 10px 12px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
  pointer-events: auto;
  backdrop-filter: blur(8px);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.tb-mini-low {
  animation: tbPulseWarn 1.2s infinite alternate;
}

.tb-mini-streaming {
  box-shadow: 0 0 22px var(--sect-accent, #f59e0b);
}

@keyframes tbPulseWarn {
  from { box-shadow: 0 0 8px rgba(239, 68, 68, 0.4); border-color: #ef4444; }
  to { box-shadow: 0 0 22px rgba(239, 68, 68, 0.95); border-color: #fde047; }
}

.tb-mini-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.tb-mini-sect-btn {
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f8fafc;
  border-radius: 99px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tb-mini-sect-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.tb-mini-count {
  font-size: 17px;
  font-weight: 900;
  color: #fde047;
}

.tb-mini-count small {
  font-size: 10px;
  font-weight: 600;
  color: #cbd5e1;
}

.tb-mini-bar-track {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 99px;
  overflow: hidden;
}

.tb-mini-bar-fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.22s linear;
}

.tb-mini-drain-tag {
  margin-top: 5px;
  font-size: 10px;
  font-weight: 700;
  color: #fca5a5;
  text-align: center;
}

.tb-mini-actions {
  margin-top: 8px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.tb-mini-open-btn {
  background: linear-gradient(135deg, #ea580c, #f59e0b);
  border: 1px solid #fde047;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  border-radius: 9px;
  padding: 6px 4px;
  cursor: pointer;
}

.tb-mini-pray-btn {
  background: #1e293b;
  border: 1px solid #64748b;
  color: #e2e8f0;
  font-size: 10.5px;
  font-weight: 700;
  border-radius: 9px;
  padding: 6px 4px;
  cursor: pointer;
  user-select: none;
}

.tb-mini-pray-btn.active {
  background: #854d0e;
  border-color: #fde047;
  color: #fef08a;
  box-shadow: 0 0 12px rgba(250, 204, 21, 0.6);
}

/* --- Modals & Backdrops --- */
.tb-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.78);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  pointer-events: auto;
  z-index: 40;
}

.tb-modal {
  width: 100%;
  max-width: 720px;
  max-height: 92vh;
  overflow-y: auto;
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
  border: 3px solid var(--sect-accent, #f97316);
  border-radius: 22px;
  padding: 20px;
  color: #f8fafc;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
  animation: tbDropDown 0.38s cubic-bezier(0.22, 1.25, 0.36, 1);
}

@keyframes tbDropDown {
  0% { opacity: 0; transform: translateY(-90px) scale(0.94); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.tb-kiosk-top-strip {
  background: linear-gradient(90deg, #ea580c, #f59e0b);
  color: #fff;
  font-weight: 900;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 99px;
  display: inline-block;
  margin-bottom: 8px;
}

.tb-title {
  margin: 4px 0 6px;
  font-size: 21px;
  font-weight: 900;
  color: #fef08a;
}

.tb-subtitle {
  margin: 0 0 16px;
  font-size: 13px;
  color: #cbd5e1;
}

/* --- Sect Selector Grid --- */
.tb-sect-modal {
  max-width: 820px;
  text-align: center;
}

.tb-sect-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

@media (max-width: 760px) {
  .tb-sect-grid {
    grid-template-columns: 1fr;
  }
}

.tb-sect-card {
  background: rgba(15, 23, 42, 0.9);
  border: 2px solid rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  padding: 14px 12px;
  color: #f8fafc;
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.18s ease, border-color 0.18s ease;
}

.tb-sect-card:hover {
  transform: translateY(-4px);
  border-color: var(--sect-accent, #fde047);
}

.tb-sect-avatar-wrap {
  width: 82px;
  height: 82px;
  margin: 0 auto 4px;
}

.tb-sect-avatar {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tb-sect-badge {
  font-size: 15px;
  font-weight: 900;
  text-align: center;
  color: #fde047;
}

.tb-sect-temple {
  font-size: 11.5px;
  text-align: center;
  color: #94a3b8;
}

.tb-sect-unit {
  font-size: 11.5px;
  font-weight: 700;
  text-align: center;
  background: rgba(255, 255, 255, 0.07);
  padding: 4px;
  border-radius: 8px;
}

.tb-sect-list {
  margin: 4px 0 8px;
  padding-left: 16px;
  font-size: 11px;
  color: #cbd5e1;
  line-height: 1.45;
  flex: 1;
}

.tb-sect-cta {
  text-align: center;
  padding: 8px;
  border-radius: 10px;
  font-weight: 800;
  font-size: 12px;
  color: #fff;
}

/* --- TermBoon Kiosk Cabinet --- */
.tb-kiosk-cabinet {
  max-width: 600px;
  padding: 0;
  overflow: hidden;
  border-width: 4px;
  border-color: #f97316;
}

.tb-kiosk-banner {
  background: linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f59e0b 100%);
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 3px solid #fde047;
}

.tb-kiosk-brand {
  display: flex;
  flex-direction: column;
}

.tb-kiosk-logo {
  font-size: 20px;
  font-weight: 900;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0,0,0,0.35);
}

.tb-kiosk-slogan {
  font-size: 11px;
  color: #fef3c7;
  font-weight: 600;
}

.tb-close-x {
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;
  width: 30px;
  height: 30px;
  border-radius: 99px;
  cursor: pointer;
  font-weight: 800;
}

.tb-kiosk-screen {
  margin: 14px 16px 10px;
  background: #020617;
  border: 2px solid var(--sect-accent, #f59e0b);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.tb-kiosk-char {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
}

.tb-kiosk-temple {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 700;
}

.tb-kiosk-balance {
  font-size: 18px;
  margin: 2px 0;
}

.tb-kiosk-balance strong {
  font-size: 24px;
  color: #fde047;
}

.tb-kiosk-alert {
  font-size: 11.5px;
  color: #cbd5e1;
}

.tb-kiosk-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 0 16px;
}

.tb-tab-btn {
  background: #1e293b;
  border: 1px solid #475569;
  color: #cbd5e1;
  padding: 9px 6px;
  border-radius: 10px;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.tb-tab-btn.active {
  background: #7c2d12;
  border-color: #fde047;
  color: #fef08a;
}

.tb-kiosk-body {
  padding: 14px 16px;
}

.tb-ritual-knock {
  text-align: center;
}

.tb-giant-knock-btn {
  position: relative;
  width: 100%;
  padding: 20px 16px;
  border-radius: 16px;
  border: 3px solid #fde047;
  background: radial-gradient(circle at top, #f59e0b, #b45309);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  box-shadow: 0 8px 22px rgba(245, 158, 11, 0.35);
  transition: transform 0.06s ease;
}

.tb-giant-knock-btn:active {
  transform: scale(0.96);
}

.tb-knock-emoji {
  font-size: 38px;
}

.tb-knock-title {
  font-size: 18px;
  font-weight: 900;
}

.tb-knock-reward {
  font-size: 12px;
  color: #fef08a;
  font-weight: 700;
}

.tb-floating-plus {
  position: absolute;
  top: 12px;
  right: 24px;
  font-size: 22px;
  font-weight: 900;
  color: #fef08a;
  animation: tbFloatUp 0.55s ease-out forwards;
}

@keyframes tbFloatUp {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-34px) scale(1.25); }
}

.tb-hint {
  margin-top: 8px;
  font-size: 11.5px;
  color: #94a3b8;
  text-align: center;
}

.tb-mantra-label {
  font-size: 12px;
  color: #fcd34d;
  margin-bottom: 6px;
  font-weight: 700;
}

.tb-mantra-target {
  background: #020617;
  border: 1px dashed #64748b;
  padding: 12px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.3px;
  margin-bottom: 10px;
  user-select: none;
}

.tb-char-pending { color: #94a3b8; }
.tb-char-ok { color: #4ade80; }
.tb-char-err { color: #f87171; text-decoration: underline; }

.tb-mantra-input {
  width: 100%;
  padding: 11px 12px;
  border-radius: 10px;
  border: 2px solid #475569;
  background: #0f172a;
  color: #f8fafc;
  font-size: 14px;
  outline: none;
}

.tb-mantra-input:focus {
  border-color: #fde047;
}

.tb-chant-verse-box {
  background: #020617;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 12px;
  text-align: center;
  margin-bottom: 10px;
}

.tb-chant-step {
  font-size: 11px;
  color: #94a3b8;
}

.tb-chant-verse {
  font-size: 16px;
  font-weight: 800;
  color: #fde047;
  margin: 6px 0 10px;
}

.tb-chant-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.tb-beat-dot {
  width: 12px;
  height: 12px;
  border-radius: 99px;
  background: #334155;
}

.tb-beat-dot.lit {
  background: #4ade80;
  box-shadow: 0 0 10px #4ade80;
}

.tb-chant-btn-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.tb-chant-tap-btn,
.tb-pray-hold-btn {
  padding: 12px 10px;
  border-radius: 12px;
  border: 2px solid #eab308;
  background: #422006;
  color: #fef08a;
  font-weight: 800;
  font-size: 12px;
  cursor: pointer;
}

.tb-pray-hold-btn.holding {
  background: #15803d;
  border-color: #86efac;
  color: #fff;
}

.tb-success-toast {
  margin-top: 10px;
  background: #14532d;
  border: 1px solid #4ade80;
  color: #dcfce7;
  padding: 8px 12px;
  border-radius: 10px;
  text-align: center;
  font-size: 12.5px;
  font-weight: 700;
}

.tb-kiosk-footer {
  padding: 12px 16px 16px;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.tb-unlock-btn {
  width: 100%;
  padding: 13px 16px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  color: #fff;
  font-size: 14px;
  font-weight: 900;
  cursor: pointer;
}

.tb-unlock-btn:disabled {
  background: #334155;
  color: #94a3b8;
  cursor: not-allowed;
}

/* --- Character Speech Bubble & Jensen Ascension --- */
.tb-char-bubble-wrap {
  position: fixed;
  left: 20px;
  bottom: 108px;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  max-width: 440px;
  z-index: 30;
  pointer-events: auto;
  animation: tbPopIn 0.28s cubic-bezier(0.22, 1.3, 0.36, 1);
}

@keyframes tbPopIn {
  from { opacity: 0; transform: translateY(24px) scale(0.9); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.tb-char-portrait-box {
  width: 78px;
  height: 78px;
  border-radius: 99px;
  background: #0f172a;
  border: 3px solid var(--sect-accent, #f59e0b);
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
}

.tb-char-portrait {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tb-speech-balloon {
  background: rgba(15, 23, 42, 0.96);
  border: 2px solid var(--sect-accent, #f59e0b);
  border-radius: 16px 16px 16px 4px;
  padding: 10px 13px;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5);
}

.tb-speech-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  font-weight: 800;
  color: #fde047;
  margin-bottom: 4px;
}

.tb-speech-close {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 12px;
}

.tb-speech-text {
  font-size: 13px;
  line-height: 1.48;
  color: #f8fafc;
}

/* ไฮไลต์พระบิดา Jensen ลอยขึ้นจากขอบล่างพร้อมลำแสงสวรรค์ขณะ AI กำลังพิมพ์! */
.tb-jensen-ascension {
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translate(-50%, 115%);
  transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  z-index: 22;
}

.tb-jensen-ascension.rising {
  transform: translate(-50%, 6%);
}

.tb-jensen-heaven-beam {
  position: absolute;
  bottom: 0;
  width: 340px;
  height: 78vh;
  background: linear-gradient(
    0deg,
    rgba(118, 185, 0, 0.42) 0%,
    rgba(250, 204, 21, 0.22) 45%,
    rgba(118, 185, 0, 0) 100%
  );
  clip-path: polygon(26% 100%, 74% 100%, 100% 0%, 0% 0%);
  filter: blur(8px);
}

.tb-jensen-ring {
  position: absolute;
  border-radius: 999px;
  border: 3px dashed #76b900;
  box-shadow: 0 0 24px rgba(118, 185, 0, 0.8);
}

.tb-ring-outer {
  width: 230px;
  height: 230px;
  bottom: 24px;
  border-color: #fde047;
  animation: tbSpin 8s linear infinite;
}

.tb-ring-inner {
  width: 186px;
  height: 186px;
  bottom: 46px;
  border-color: #76b900;
  animation: tbSpinReverse 5s linear infinite;
}

@keyframes tbSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes tbSpinReverse {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

.tb-jensen-hero-img {
  position: relative;
  max-width: 230px;
  max-height: 200px;
  width: auto;
  height: auto;
  border-radius: 16px;
  object-fit: contain;
  filter: drop-shadow(0 0 24px rgba(118, 185, 0, 0.92));
}

.tb-jensen-tag {
  position: relative;
  margin-bottom: 14px;
  background: linear-gradient(90deg, #052e16, #365314, #052e16);
  border: 1.5px solid #bef264;
  color: #ecfccb;
  font-size: 11px;
  font-weight: 900;
  padding: 4px 12px;
  border-radius: 99px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.6);
}

/* หลวงพ่อ / คุณพ่อบาทหลวงลอยมุมซ้ายล่างขณะ AI กำลังพิมพ์ */
.tb-streaming-guardian {
  position: fixed;
  left: 22px;
  bottom: 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  pointer-events: none;
  z-index: 21;
}

.tb-dhamma-wheel {
  position: absolute;
  left: -6px;
  width: 84px;
  height: 84px;
  border-radius: 999px;
  border: 3px dashed #fde047;
  animation: tbSpin 7s linear infinite;
}

.tb-stained-glass-ray {
  position: absolute;
  left: -10px;
  bottom: 0;
  width: 96px;
  height: 180px;
  background: linear-gradient(0deg, rgba(96, 165, 250, 0.42), rgba(251, 191, 36, 0));
  filter: blur(6px);
}

.tb-guardian-img {
  position: relative;
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.tb-guardian-caption {
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(255,255,255,0.2);
  padding: 5px 10px;
  border-radius: 99px;
  font-size: 11.5px;
  color: #fef08a;
  font-weight: 700;
}

/* --- Passive Haunts (Low Faith < 25) --- */
.tb-smoke-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 15;
}

.tb-candle-vignette {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 15;
}

.tb-low-faith-pill {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(127, 29, 29, 0.92);
  border: 1.5px solid #fde047;
  color: #fef3c7;
  padding: 6px 14px;
  border-radius: 99px;
  font-size: 12px;
  font-weight: 700;
  z-index: 25;
  pointer-events: none;
}

.tb-gpu-artifact-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 15;
  background: repeating-linear-gradient(
    0deg,
    rgba(118, 185, 0, 0.06) 0px,
    rgba(118, 185, 0, 0.06) 2px,
    transparent 2px,
    transparent 9px
  );
}

.tb-vram-popup {
  position: fixed;
  width: 280px;
  background: #052e16;
  border: 2px solid #76b900;
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.75), 0 0 16px rgba(118, 185, 0, 0.55);
  z-index: 26;
  pointer-events: auto;
  transition: left 0.16s ease-out, top 0.16s ease-out;
}

.tb-vram-titlebar {
  background: #76b900;
  color: #052e16;
  font-weight: 900;
  font-size: 12px;
  padding: 5px 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tb-vram-fake-close {
  background: #052e16;
  color: #bef264;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 900;
  padding: 1px 6px;
}

.tb-vram-body {
  padding: 10px;
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #bef264;
}

.tb-vram-topup-btn {
  margin-top: 8px;
  width: 100%;
  padding: 6px;
  border-radius: 6px;
  border: 1px solid #bef264;
  background: #14532d;
  color: #ecfccb;
  font-weight: 800;
  font-size: 11px;
  cursor: pointer;
}

/* --- Prompt #2 Trials --- */
.tb-trial-modal {
  max-width: 650px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tb-trial-badge {
  align-self: flex-start;
  background: rgba(250, 204, 21, 0.16);
  border: 1px solid #fde047;
  color: #fde047;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 800;
}

.tb-incense-stage {
  background: #020617;
  border: 1px solid #78350f;
  border-radius: 14px;
  padding: 14px;
  text-align: center;
}

.tb-sticks-row {
  display: flex;
  justify-content: center;
  gap: 18px;
  margin-bottom: 10px;
}

.tb-incense-stick {
  background: rgba(255,255,255,0.05);
  border: 1.5px solid #78350f;
  border-radius: 12px;
  padding: 10px 14px;
  color: #e2e8f0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.tb-incense-stick.lit {
  border-color: #fde047;
  background: rgba(245, 158, 11, 0.18);
}

.tb-stick-body {
  width: 5px;
  height: 44px;
  background: #dc2626;
  border-radius: 3px;
}

.tb-stick-label {
  font-size: 11px;
  font-weight: 700;
}

.tb-burner-pot {
  background: linear-gradient(90deg, #b45309, #fbbf24, #b45309);
  color: #451a03;
  font-weight: 900;
  font-size: 13px;
  padding: 8px;
  border-radius: 10px;
}

.tb-offering-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.tb-offering-card {
  background: #0f172a;
  border: 2px solid #334155;
  border-radius: 12px;
  padding: 10px 8px;
  color: #f8fafc;
  cursor: pointer;
  text-align: center;
}

.tb-offering-card.selected {
  border-color: #fde047;
  background: rgba(245, 158, 11, 0.2);
}

.tb-confessional {
  position: relative;
}

.tb-lattice-pattern {
  height: 28px;
  border-radius: 8px;
  background: repeating-linear-gradient(
    45deg,
    #451a03,
    #451a03 8px,
    #78350f 8px,
    #78350f 16px
  );
  opacity: 0.8;
}

.tb-sins-checklist {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #020617;
  padding: 12px;
  border-radius: 12px;
}

.tb-sin-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  cursor: pointer;
}

.tb-oven-arena {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: center;
}

.tb-rtx-card-draggable {
  background: linear-gradient(135deg, #18181b, #3f3f46);
  border: 2px solid #76b900;
  border-radius: 14px;
  padding: 16px;
  text-align: center;
  cursor: grab;
  user-select: none;
}

.tb-gpu-fans { font-size: 26px; }
.tb-gpu-name { font-size: 16px; font-weight: 900; color: #bef264; margin: 4px 0; }
.tb-gpu-hint { font-size: 11px; color: #cbd5e1; }

.tb-gpu-sacrificed-msg {
  background: #052e16;
  border: 1px solid #76b900;
  color: #bef264;
  padding: 18px;
  border-radius: 12px;
  text-align: center;
  font-weight: 800;
  font-size: 13px;
}

.tb-sacred-oven {
  background: #1e293b;
  border: 3px dashed #94a3b8;
  border-radius: 16px;
  padding: 14px;
  text-align: center;
}

.tb-sacred-oven.baked {
  border-style: solid;
  border-color: #76b900;
  background: #052e16;
  box-shadow: 0 0 24px rgba(118, 185, 0, 0.55);
}

.tb-oven-knobs {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 8px;
  font-weight: 800;
}

.tb-oven-window {
  background: #020617;
  border-radius: 10px;
  padding: 22px 10px;
  font-size: 13px;
  font-weight: 800;
  color: #fde047;
}

/* --- Sin Bouncer Layer --- */
.tb-sin-layer {
  position: fixed;
  inset: 0;
  z-index: 45;
  pointer-events: none;
}

.tb-lightning-flash {
  position: fixed;
  inset: 0;
  background: rgba(254, 240, 138, 0.82);
  display: flex;
  justify-content: center;
  align-items: stretch;
  animation: tbFlashFade 0.68s ease-out forwards;
}

.tb-flash-agi_cult {
  background: rgba(118, 185, 0, 0.78);
}

.tb-flash-christianity {
  background: rgba(239, 68, 68, 0.68);
}

@keyframes tbFlashFade {
  0% { opacity: 1; }
  30% { opacity: 0.35; }
  55% { opacity: 0.92; }
  100% { opacity: 0; }
}

.tb-lightning-bolt {
  height: 100vh;
  width: auto;
}

.tb-sin-banner {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #7f1d1d, #991b1b);
  border: 2px solid #fde047;
  border-radius: 16px;
  padding: 10px 18px;
  text-align: center;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
  pointer-events: auto;
}

.tb-sin-banner-title {
  font-size: 14px;
  font-weight: 900;
  color: #fef08a;
}

.tb-sin-banner-sub {
  font-size: 12px;
  color: #fee2e2;
  margin-top: 3px;
}

.tb-sin-counter {
  display: inline-block;
  background: #fde047;
  color: #7f1d1d;
  font-weight: 900;
  padding: 1px 8px;
  border-radius: 99px;
  font-size: 14px;
}

.tb-bouncer-target {
  position: fixed;
  top: 0;
  left: 0;
  width: 78px;
  height: 88px;
  background: transparent;
  border: none;
  cursor: crosshair;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0;
  user-select: none;
}

.tb-bouncer-img {
  width: 66px;
  height: 66px;
  object-fit: contain;
}

.tb-bouncer-hit-tag {
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid #fde047;
  color: #fde047;
  font-size: 10px;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 99px;
  white-space: nowrap;
}

/* --- Circular Camera Mirror --- */
.tb-cam-bubble-wrap {
  position: fixed;
  right: 16px;
  bottom: 92px;
  width: 158px;
  height: 158px;
  border-radius: 999px;
  border: 3.5px solid var(--sect-accent, #f59e0b);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
  background: #020617;
  pointer-events: auto;
  z-index: 28;
  overflow: visible;
}

.tb-cam-bubble-wrap.praying {
  border-color: #fde047;
  box-shadow: 0 0 28px rgba(250, 204, 21, 0.95);
}

.tb-cam-iframe {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 999px;
  overflow: hidden;
  display: block;
}

.tb-cam-controls {
  position: absolute;
  top: -8px;
  right: -4px;
  display: flex;
  gap: 4px;
  z-index: 3;
}

.tb-cam-mini-btn {
  width: 24px;
  height: 24px;
  border-radius: 99px;
  border: 1px solid #cbd5e1;
  background: #0f172a;
  color: #f8fafc;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tb-cam-collapsed-pill {
  position: fixed;
  right: 16px;
  bottom: 92px;
  background: #0f172a;
  border: 2px solid #f59e0b;
  color: #fde047;
  font-size: 11.5px;
  font-weight: 800;
  padding: 7px 12px;
  border-radius: 99px;
  cursor: pointer;
  pointer-events: auto;
  z-index: 28;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
`;
