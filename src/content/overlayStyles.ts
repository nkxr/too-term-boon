import THEME_CSS from '../shared/theme.css?inline';

/**
 * สไตล์ของเลเยอร์บนหน้าแชท (อยู่ใน Shadow DOM จึงไม่ตีกับ CSS ของ ChatGPT / Gemini / Claude)
 * ใช้ระบบหน้าตาเดียวกับหน้า popup และหน้าตั้งค่า (theme.css)
 */
const OVERLAY_ONLY_CSS = `
:host {
  all: initial;
}
* {
  box-sizing: border-box;
}
.tb-root {
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  pointer-events: none;
  overflow: hidden;
  font-family: var(--f-body);
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
.tb-root button {
  font-family: inherit;
}
.tb-hint {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--ink-2);
  text-align: center;
}
.tb-mt {
  margin-top: 12px;
}

/* =========================================================
   กลุ่มมุมจอ (สลิป + ตัวละคร + กล้อง + ป้าย) ลากย้ายได้ทั้งกลุ่ม
   ========================================================= */
.tb-dock {
  position: fixed;
  z-index: 30;
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 12px;
  pointer-events: none;
}
.tb-dock-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  pointer-events: none;
}
.tb-dock-col > * {
  pointer-events: auto;
}
.tb-dock > * {
  pointer-events: auto;
}
.tb-dock.is-dragging,
.tb-dock.is-dragging * {
  cursor: grabbing !important;
  user-select: none;
}

/* ---------- ป้ายตู้บุญ ---------- */
.tb-widget {
  width: 252px;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 14px;
  box-shadow: 4px 4px 0 var(--ink), 0 10px 30px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  animation: tbRise 0.3s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.tb-widget.is-burning {
  box-shadow: 4px 4px 0 var(--ink), 0 0 0 3px var(--accent), 0 10px 30px rgba(0, 0, 0, 0.25);
}
.tb-widget-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 7px 7px 8px;
  cursor: grab;
  touch-action: none;
}
.tb-brand-mark--sm {
  width: 24px;
  height: 24px;
  border-radius: 6px;
}
.tb-widget-sect {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 2px 9px 2px 7px;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  border-radius: 99px;
  background: rgba(0, 0, 0, 0.16);
  color: #fff;
  font: 600 12.5px/1.5 var(--f-display);
  cursor: pointer;
  white-space: nowrap;
}
.tb-widget-sect:hover {
  background: rgba(0, 0, 0, 0.28);
}
.tb-widget-grip {
  margin-left: auto;
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.7);
}
.tb-widget-iconbtn {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  border-radius: 6px;
  background: transparent;
  color: #fff;
  cursor: pointer;
}
.tb-widget-iconbtn:hover {
  background: rgba(0, 0, 0, 0.2);
}
.tb-widget-body {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 10px;
}
.tb-widget-lcd {
  padding: 6px 9px 7px;
}
.tb-widget-lcd-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font: 600 11px/1.3 var(--f-display);
  letter-spacing: 0.03em;
}
.tb-lcd-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1.5px solid var(--lcd-ink);
}
.tb-lcd-dot.on {
  background: var(--lcd-ink);
  animation: tbBlink 0.6s steps(2) infinite;
}
.tb-widget-lcd-num {
  text-align: right;
  font-size: 34px;
  padding: 2px 0 1px;
}
.tb-widget-lcd-status {
  font: 500 11.5px/1.3 var(--f-body);
  border-top: 1.5px dashed rgba(31, 43, 20, 0.35);
  padding-top: 4px;
}
.tb-widget-actions {
  display: flex;
  gap: 7px;
}
.tb-widget-actions .tb-btn:not(.tb-btn--icon) {
  flex: 1;
  gap: 5px;
  padding: 4px 8px;
  white-space: nowrap;
}
.tb-widget.is-low .tb-widget-lcd-status {
  color: #7a1510;
  font-weight: 600;
}

/* ป้ายแบบย่อ */
.tb-widget--mini {
  width: auto;
  border: none;
  background: none;
  box-shadow: none;
  overflow: visible;
  touch-action: none;
}
.tb-mini-face {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 68px;
  padding: 9px 7px 8px;
  border: 2px solid var(--ink);
  border-radius: 13px;
  background: var(--casing);
  box-shadow: 3px 3px 0 var(--ink), 0 8px 20px rgba(0, 0, 0, 0.25);
  cursor: pointer;
}
.tb-mini-face:hover {
  background: var(--casing-hi);
}
.tb-mini-lcd {
  display: block;
  width: 100%;
  padding: 4px 5px 3px;
  text-align: right;
  font-size: 18px;
}
.tb-mini-slot {
  display: block;
  width: 30px;
  height: 5px;
  border-radius: 3px;
  background: var(--ink);
}
.tb-widget--mini.is-low .tb-mini-face {
  animation: tbNudge 1.6s ease-in-out infinite;
}
.tb-widget--mini.is-burning .tb-mini-face {
  box-shadow: 3px 3px 0 var(--ink), 0 0 0 3px var(--accent);
}

/* ---------- สลิปใบเสร็จคำพูดตัวละคร ---------- */
.tb-receipt {
  width: 292px;
  filter: drop-shadow(3px 4px 0 rgba(28, 26, 23, 0.9)) drop-shadow(0 10px 18px rgba(0, 0, 0, 0.22));
  animation: tbPrint 0.42s cubic-bezier(0.2, 1, 0.3, 1);
  transform-origin: bottom right;
}
.tb-receipt-paper {
  position: relative;
  padding: 10px 14px 18px;
  background: #fffdf7;
  border: 2px solid var(--ink);
  border-bottom: none;
  border-radius: 6px 6px 0 0;
  -webkit-mask: linear-gradient(#000 0 0) top / 100% calc(100% - 8px) no-repeat,
    conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 12px 8px repeat-x;
  mask: linear-gradient(#000 0 0) top / 100% calc(100% - 8px) no-repeat,
    conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 12px 8px repeat-x;
}
.tb-receipt-top {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 7px;
  border-bottom: 1.5px dashed var(--line);
  font: 600 11px/1.2 var(--f-mono);
  letter-spacing: 0.06em;
  color: var(--ink-2);
}
.tb-receipt-top span:first-child {
  font-family: var(--f-display);
  letter-spacing: 0.02em;
  color: var(--ink);
}
.tb-receipt-top span:nth-child(2) {
  margin-left: auto;
}
.tb-receipt-close {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1.5px solid var(--line);
  border-radius: 5px;
  background: transparent;
  color: var(--ink-2);
  cursor: pointer;
}
.tb-receipt-close:hover {
  border-color: var(--ink);
  color: var(--ink);
}
.tb-receipt-who {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 9px;
}
.tb-receipt-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  object-fit: cover;
  background: var(--paper-2);
}
.tb-receipt-name {
  font: 700 14.5px/1.25 var(--f-display);
}
.tb-receipt-kind {
  display: inline-block;
  margin-top: 2px;
  padding: 0 6px;
  border-radius: 4px;
  background: var(--accent);
  color: var(--accent-ink);
  font: 600 11px/1.6 var(--f-display);
}
.tb-receipt--onSin .tb-receipt-kind,
.tb-receipt--onLowFaith .tb-receipt-kind {
  background: var(--casing);
  color: #fff;
}
.tb-receipt-text {
  margin: 9px 0 10px;
  font: 400 14px/1.6 var(--f-body);
  color: var(--ink);
}
.tb-receipt-foot {
  display: flex;
  justify-content: space-between;
  padding-top: 7px;
  border-top: 1.5px dashed var(--line);
  font: 600 11.5px/1.2 var(--f-mono);
  color: var(--ink-2);
}

/* ---------- ตัวละครนั่งประจำตู้ตอน AI ตอบ ---------- */
.tb-guardian {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 110px;
  pointer-events: none !important;
  animation: tbRise 0.35s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.tb-guardian-ring {
  position: absolute;
  top: -8px;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  animation: tbSpin 9s linear infinite;
}
.tb-guardian-ring--buddhism {
  background: repeating-conic-gradient(from 0deg, rgba(232, 163, 23, 0.55) 0 10deg, transparent 10deg 30deg);
  -webkit-mask: radial-gradient(circle, transparent 46%, #000 47%, #000 70%, transparent 71%);
  mask: radial-gradient(circle, transparent 46%, #000 47%, #000 70%, transparent 71%);
}
.tb-guardian-ring--christianity {
  background: conic-gradient(#c8241c, #e8a317, #2d4fa0, #5fa51e, #7b3fa0, #c8241c);
  opacity: 0.5;
  -webkit-mask: radial-gradient(circle, transparent 46%, #000 47%, #000 70%, transparent 71%);
  mask: radial-gradient(circle, transparent 46%, #000 47%, #000 70%, transparent 71%);
}
.tb-guardian-img {
  position: relative;
  width: 88px;
  height: 88px;
  animation: tbFloat 2.4s ease-in-out infinite;
}
.tb-guardian-cap {
  position: relative;
  margin-top: 4px;
  padding: 1px 8px;
  border: 1.5px solid var(--ink);
  border-radius: 99px;
  background: var(--paper);
  font: 600 11px/1.6 var(--f-display);
  white-space: nowrap;
}

/* ---------- กระจกกล้อง ---------- */
.tb-cam {
  position: relative;
  width: 148px;
  height: 148px;
  border-radius: 50%;
  border: 3px solid var(--ink);
  box-shadow: 0 0 0 4px var(--paper), 0 0 0 6px var(--ink), 0 10px 24px rgba(0, 0, 0, 0.3);
  margin: 6px 6px 6px 0;
  background: #000;
}
.tb-cam.is-praying {
  box-shadow: 0 0 0 4px var(--gold), 0 0 0 6px var(--ink), 0 0 30px rgba(232, 163, 23, 0.8);
}
.tb-cam-iframe {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 50%;
  display: block;
}
.tb-cam-tools {
  position: absolute;
  top: -6px;
  right: -6px;
  display: flex;
  gap: 4px;
}
.tb-cam-tool {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 2px solid var(--ink);
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
  box-shadow: 0 2px 0 var(--ink);
}
.tb-cam-tool:hover {
  background: var(--gold-l);
}

/* =========================================================
   หน้าต่างตู้ (เติมบุญ / เลือกสาย / ด่านพิเศษ)
   ========================================================= */
.tb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(20, 16, 12, 0.62);
  backdrop-filter: blur(3px) saturate(0.8);
  pointer-events: auto;
  animation: tbFade 0.2s ease-out;
}
.tb-cabinet {
  width: 100%;
  max-width: 640px;
  max-height: calc(100vh - 36px);
  display: flex;
  flex-direction: column;
  background: var(--paper);
  border: 3px solid var(--ink);
  border-radius: 18px;
  box-shadow: 8px 8px 0 var(--ink), 0 30px 80px rgba(0, 0, 0, 0.45);
  overflow: hidden;
  animation: tbDrop 0.42s cubic-bezier(0.2, 1.25, 0.35, 1);
}
.tb-cabinet--wide {
  max-width: 900px;
}
.tb-cabinet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 13px;
  flex: none;
}
.tb-cabinet-head .tb-btn {
  flex: none;
}
.tb-cabinet-body {
  padding: 16px;
  overflow-y: auto;
}
.tb-cabinet-foot {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 12px 16px 16px;
  background: var(--paper-2);
  border-top: 2px solid var(--ink);
}
.tb-coinslot {
  width: 92px;
  height: 9px;
  border-radius: 5px;
  background: var(--ink);
  box-shadow: inset 0 2px 0 #000, 0 1px 0 #fff;
}

/* หน้าจอตู้: ช่องตัวละคร + LCD */
.tb-kiosk-screenrow {
  display: grid;
  grid-template-columns: 104px 1fr;
  gap: 12px;
}
.tb-kiosk-window {
  display: grid;
  place-items: center;
  height: 104px;
  border: 2px solid var(--ink);
  border-radius: 12px;
  background: radial-gradient(circle at 50% 40%, #fff 0, var(--paper-2) 70%);
  overflow: hidden;
}
.tb-kiosk-window img {
  width: 96px;
  height: 96px;
  object-fit: contain;
}
.tb-kiosk-lcd {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px 12px;
}
.tb-kiosk-lcd-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font: 600 12px/1.3 var(--f-display);
}
.tb-kiosk-lcd-top span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.tb-kiosk-lcd-num {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 8px;
  font-size: 40px;
}
.tb-kiosk-lcd-unit {
  font: 600 14px/1 var(--f-display);
}
.tb-kiosk-lcd-msg {
  font: 500 12px/1.4 var(--f-body);
  border-top: 1.5px dashed rgba(31, 43, 20, 0.35);
  padding-top: 4px;
}
.tb-kiosk-lcd-msg.is-blink {
  animation: tbBlink 1s steps(2) infinite;
  font-weight: 600;
}

/* เมนูตู้ 1 2 3 */
.tb-kiosk-menu {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 14px;
}
.tb-kiosk-menubtn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  background: var(--paper);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  box-shadow: 0 3px 0 var(--ink);
}
.tb-kiosk-menubtn:hover {
  background: #fffdf8;
}
.tb-kiosk-menubtn.is-active {
  background: var(--accent);
  color: var(--accent-ink);
  transform: translateY(2px);
  box-shadow: 0 1px 0 var(--ink);
}
.tb-kiosk-menukey {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: var(--ink);
  color: var(--paper);
  font: 700 12px/1 var(--f-mono);
}
.tb-kiosk-menutext {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.tb-kiosk-menutext b {
  font: 700 13.5px/1.25 var(--f-display);
}
.tb-kiosk-menutext small {
  font: 500 11.5px/1.3 var(--f-body);
  opacity: 0.8;
}
.tb-kiosk-stage {
  position: relative;
  margin-top: 14px;
  padding: 16px;
  border: 2px dashed var(--line);
  border-radius: 12px;
  background: #fffdf8;
}
.tb-ritual {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* แท็บเคาะ */
.tb-knock-pad {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 22px 16px 20px;
  border: 3px solid var(--ink);
  border-radius: 16px;
  background: var(--accent);
  color: var(--accent-ink);
  cursor: pointer;
  box-shadow: 0 6px 0 var(--ink);
  transition: transform 0.05s ease, box-shadow 0.05s ease;
  user-select: none;
}
.tb-knock-pad:active {
  transform: translateY(5px);
  box-shadow: 0 1px 0 var(--ink);
}
.tb-knock-title {
  font: 700 20px/1.2 var(--f-display);
}
.tb-knock-sub {
  font: 600 13px/1.3 var(--f-body);
  opacity: 0.85;
}
.tb-knock-pop {
  position: absolute;
  top: 12px;
  right: 22px;
  font: 700 26px/1 var(--f-seg);
  color: var(--accent-ink);
  animation: tbPop 0.7s ease-out forwards;
  pointer-events: none;
}

/* แท็บพิมพ์บทสวด */
.tb-mantra-target {
  padding: 12px 14px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  background: var(--paper-2);
  font: 600 19px/1.6 var(--f-body);
  letter-spacing: 0.02em;
  user-select: none;
}
.tb-mantra-target .is-pending {
  color: var(--ink-3);
}
.tb-mantra-target .is-ok {
  color: var(--ok);
}
.tb-mantra-target .is-err {
  color: #fff;
  background: var(--casing);
  border-radius: 3px;
}

/* แท็บสวด */
.tb-chant-card {
  padding: 12px 14px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  background: var(--paper-2);
  text-align: center;
}
.tb-chant-verse {
  margin: 6px 0 10px;
  font: 700 19px/1.5 var(--f-display);
}
.tb-chant-beats {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.tb-chant-beats i {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  background: var(--paper);
}
.tb-chant-beats i.on {
  background: var(--accent);
}
.tb-chant-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.tb-toast {
  position: absolute;
  left: 50%;
  bottom: -14px;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border: 2px solid var(--ink);
  border-radius: 99px;
  background: var(--ok);
  color: #fff;
  font: 600 13px/1.4 var(--f-display);
  white-space: nowrap;
  animation: tbRise 0.3s ease-out;
}

/* เลือกสาย */
.tb-sect-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.tb-sect-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 16px 14px 14px;
  border: 2px solid var(--ink);
  border-radius: 14px;
  background: var(--paper);
  color: var(--ink);
  text-align: center;
  cursor: pointer;
  box-shadow: 0 4px 0 var(--ink);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.tb-sect-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 7px 0 var(--ink);
}
.tb-sect-card.is-active {
  background: #fffdf8;
  outline: 3px solid var(--accent);
  outline-offset: -7px;
}
.tb-sect-num {
  position: absolute;
  top: 10px;
  left: 10px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: var(--ink);
  color: var(--paper);
  font: 700 12px/1 var(--f-mono);
}
.tb-sect-avatar {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 50%;
}
.tb-sect-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: 700 17px/1.25 var(--f-display);
}
.tb-sect-temple {
  font-size: 12.5px;
  color: var(--ink-2);
  margin-top: -4px;
}
.tb-sect-list {
  list-style: none;
  margin: 4px 0 6px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  width: 100%;
}
.tb-sect-list li {
  display: flex;
  gap: 7px;
  align-items: flex-start;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ink-2);
}
.tb-sect-list li .tb-ico {
  margin-top: 2px;
  color: var(--accent);
}
.tb-sect-christianity .tb-sect-list li .tb-ico {
  color: var(--accent);
}
.tb-sect-cta {
  margin-top: auto;
  pointer-events: none;
}

/* ด่านพิเศษ */
.tb-trial-title {
  margin: 0;
  font: 700 21px/1.35 var(--f-display);
}
.tb-trial-lead {
  margin: 6px 0 14px;
  color: var(--ink-2);
  font-size: 14px;
}
.tb-incense-row {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 18px;
  padding: 12px;
  border: 2px dashed var(--line);
  border-radius: 12px;
  background: #fffdf8;
}
.tb-incense-side {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 10px;
}
.tb-incense-lcd {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 4px 12px;
  font-size: 30px;
}
.tb-incense-lcd > span:last-child {
  font: 600 13px/1 var(--f-display);
}
.tb-smoke-wisp {
  animation: tbWisp 2.4s ease-in-out infinite;
}
.tb-offer-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 6px;
}
.tb-offer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 8px;
  border: 2px solid var(--ink);
  border-radius: 12px;
  background: var(--paper);
  color: var(--ink);
  font: 600 12.5px/1.35 var(--f-body);
  cursor: pointer;
  box-shadow: 0 3px 0 var(--ink);
}
.tb-offer.is-picked {
  background: var(--gold-l);
  transform: translateY(2px);
  box-shadow: 0 1px 0 var(--ink);
}
.tb-confess {
  position: relative;
  padding: 14px;
  border: 2px solid var(--ink);
  border-radius: 12px;
  background: #5b3a22;
  overflow: hidden;
}
.tb-confess-lattice {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(45deg, rgba(0, 0, 0, 0.25) 0 3px, transparent 3px 16px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.25) 0 3px, transparent 3px 16px);
}
.tb-confess-list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.tb-confess-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border: 2px solid var(--ink);
  border-radius: 9px;
  background: var(--paper);
  font-size: 14px;
  cursor: pointer;
}
.tb-confess-item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.tb-confess-box {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border: 2px solid var(--ink);
  border-radius: 5px;
  background: #fff;
}
.tb-confess-item.is-on {
  background: #e6ecf8;
}
.tb-confess-item.is-on .tb-confess-box {
  background: var(--accent);
  color: #fff;
}
.tb-oven-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: stretch;
}
.tb-gpu-slot,
.tb-oven {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 180px;
  padding: 12px;
  border: 2px dashed var(--line);
  border-radius: 12px;
  background: #fffdf8;
}
.tb-gpu {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: grab;
  animation: tbFloat 2.2s ease-in-out infinite;
}
.tb-gpu-gone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: 600 14px/1.4 var(--f-display);
  color: var(--ok);
}
.tb-oven.is-over {
  border-color: var(--accent);
  border-style: solid;
  background: #eef6e4;
}
.tb-oven.is-baked {
  border-color: var(--gold);
  border-style: solid;
}

/* =========================================================
   บาป: ฟ้าผ่า + ของเด้งหนี
   ========================================================= */
.tb-sin-layer {
  position: fixed;
  inset: 0;
  z-index: 35;
  pointer-events: none;
}
.tb-lightning-flash {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(255, 246, 208, 0.85);
  display: flex;
  justify-content: center;
  align-items: stretch;
  animation: tbFlash 0.68s ease-out forwards;
}
.tb-flash-agi_cult {
  background: rgba(95, 165, 30, 0.75);
}
.tb-flash-christianity {
  background: rgba(214, 226, 255, 0.85);
}
.tb-lightning-bolt {
  height: 100vh;
  width: auto;
  filter: drop-shadow(0 0 18px #fff);
}
.tb-sin-banner {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  width: min(560px, calc(100vw - 28px));
  border: 2px solid var(--ink);
  border-radius: 14px;
  background: var(--paper);
  box-shadow: 5px 5px 0 var(--ink);
  overflow: hidden;
  pointer-events: auto;
  animation: tbDrop 0.4s cubic-bezier(0.2, 1.25, 0.35, 1);
}
.tb-sin-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  font: 700 15px/1.2 var(--f-display);
}
.tb-sin-head .tb-chip {
  margin-left: auto;
  max-width: 50%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tb-sin-body {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  font-size: 13.5px;
}
.tb-sin-body b {
  margin: 0 4px;
}
.tb-sin-lcd {
  flex: none;
  padding: 4px 10px;
  font-size: 28px;
  margin-left: auto;
}
.tb-bouncer {
  position: fixed;
  left: 0;
  top: 0;
  width: 78px;
  height: 78px;
  padding: 0;
  border: none;
  background: none;
  cursor: crosshair;
  pointer-events: auto;
  will-change: transform;
}
.tb-bouncer-img {
  width: 100%;
  height: 100%;
  pointer-events: none;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35));
}
.tb-bouncer:active .tb-bouncer-img {
  transform: scale(0.85);
}

/* =========================================================
   ป่วนจอตอนบุญต่ำ
   ========================================================= */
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
.tb-gpu-artifact-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 15;
  background: repeating-linear-gradient(0deg, rgba(95, 165, 30, 0.07) 0 2px, transparent 2px 9px);
  animation: tbJitter 2.8s steps(1) infinite;
}
.tb-lowpill {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 6px 6px 6px 12px;
  border: 2px solid var(--ink);
  border-radius: 99px;
  background: var(--paper);
  box-shadow: 3px 3px 0 var(--ink);
  font: 600 13px/1.3 var(--f-body);
  pointer-events: auto;
  white-space: nowrap;
  animation: tbDrop 0.4s ease-out;
}
.tb-lowpill > .tb-ico {
  color: var(--casing);
}
.tb-lowpill .tb-btn {
  border-radius: 99px;
}
.tb-vram-popup {
  position: fixed;
  z-index: 18;
  width: 300px;
  border: 2px solid var(--ink);
  background: #e9e7e1;
  box-shadow: 4px 4px 0 var(--ink);
  pointer-events: auto;
  font-family: var(--f-body);
  transition: left 0.18s ease, top 0.18s ease;
}
.tb-vram-titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 3px 4px 3px 9px;
  background: linear-gradient(90deg, #1f3d0c, #5fa51e);
  color: #fff;
  font: 600 12px/1.6 var(--f-mono);
}
.tb-vram-fake-close {
  display: grid;
  place-items: center;
  width: 20px;
  height: 18px;
  padding: 0;
  border: 1.5px solid var(--ink);
  background: #e9e7e1;
  color: var(--ink);
  cursor: pointer;
}
.tb-vram-body {
  padding: 12px;
  font-size: 13px;
}
.tb-vram-err {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.tb-vram-x {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  background: var(--casing);
  color: #fff;
}
.tb-vram-err b {
  display: block;
  font: 700 13px/1.3 var(--f-mono);
}
.tb-vram-err code {
  font: 400 11.5px/1.4 var(--f-mono);
  color: var(--ink-2);
}
.tb-vram-note {
  margin-top: 8px;
  color: var(--ink-2);
  font-size: 12.5px;
}
.tb-vram-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 10px;
}
.tb-vram-btn {
  min-width: 84px;
  padding: 4px 10px;
  border: 2px solid var(--ink);
  background: #f6f5f1;
  color: var(--ink);
  font: 600 12px/1.4 var(--f-body);
  cursor: pointer;
}
.tb-vram-btn:first-child {
  outline: 1.5px dotted var(--ink);
  outline-offset: -5px;
}

/* =========================================================
   สาย AGI: พระบิดาลอยขึ้นตอน AI ตอบ
   ========================================================= */
.tb-ascension {
  position: fixed;
  left: 50%;
  bottom: 0;
  z-index: 12;
  width: 300px;
  height: 360px;
  transform: translate(-50%, 110%);
  transition: transform 0.9s cubic-bezier(0.2, 1, 0.3, 1);
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}
.tb-ascension.is-rising {
  transform: translate(-50%, 0);
}
.tb-ascension-beam {
  position: absolute;
  bottom: 0;
  width: 220px;
  height: 100vh;
  background: linear-gradient(0deg, rgba(95, 165, 30, 0.45), rgba(247, 212, 106, 0.2) 40%, transparent 75%);
  clip-path: polygon(30% 100%, 70% 100%, 100% 0, 0 0);
}
.tb-ascension-ring {
  position: absolute;
  bottom: 70px;
  border-radius: 50%;
}
.tb-ascension-ring--outer {
  width: 250px;
  height: 250px;
  border: 5px dashed var(--gold);
  animation: tbSpin 10s linear infinite;
}
.tb-ascension-ring--inner {
  width: 214px;
  height: 214px;
  bottom: 88px;
  border: 4px solid #5fa51e;
  animation: tbSpin 6s linear infinite reverse;
}
.tb-ascension-img {
  position: relative;
  width: 190px;
  height: 190px;
  margin-bottom: 100px;
  object-fit: cover;
  border-radius: 50%;
  border: 4px solid var(--ink);
  box-shadow: 0 0 0 4px var(--gold), 0 0 40px rgba(247, 212, 106, 0.9);
  animation: tbFloat 2.6s ease-in-out infinite;
}
.tb-ascension-tag {
  position: absolute;
  bottom: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border: 2px solid var(--ink);
  border-radius: 8px;
  background: var(--ink);
  color: var(--paper);
  font: 600 13px/1.3 var(--f-display);
  white-space: nowrap;
}
.tb-ascension-tag b {
  padding: 1px 6px;
  border-radius: 4px;
  background: #5fa51e;
  color: #10190a;
  font: 700 12px/1.4 var(--f-mono);
  letter-spacing: 0.08em;
}

/* =========================================================
   แอนิเมชัน
   ========================================================= */
@keyframes tbRise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tbPrint {
  from { opacity: 0; transform: translateY(18px) scaleY(0.6); }
  to { opacity: 1; transform: translateY(0) scaleY(1); }
}
@keyframes tbDrop {
  0% { opacity: 0; transform: translateY(-70px); }
  100% { opacity: 1; transform: translateY(0); }
}
.tb-sin-banner,
.tb-lowpill {
  animation-name: tbDropCentered;
}
@keyframes tbDropCentered {
  0% { opacity: 0; transform: translate(-50%, -40px); }
  100% { opacity: 1; transform: translate(-50%, 0); }
}
@keyframes tbFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes tbBlink {
  50% { opacity: 0.25; }
}
@keyframes tbPop {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-34px) scale(1.25); }
}
@keyframes tbFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes tbSpin {
  to { transform: rotate(360deg); }
}
@keyframes tbNudge {
  0%, 80%, 100% { transform: rotate(0); }
  85% { transform: rotate(-6deg); }
  90% { transform: rotate(6deg); }
  95% { transform: rotate(-3deg); }
}
@keyframes tbFlash {
  0% { opacity: 1; }
  30% { opacity: 0.35; }
  55% { opacity: 0.92; }
  100% { opacity: 0; }
}
@keyframes tbWisp {
  0%, 100% { transform: translateX(0); opacity: 0.9; }
  50% { transform: translateX(3px); opacity: 0.5; }
}
@keyframes tbJitter {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-2px, 1px); }
  40% { transform: translate(1px, -1px); }
  60% { transform: translate(0, 2px); }
  80% { transform: translate(2px, 0); }
}

@media (max-width: 760px) {
  .tb-sect-grid,
  .tb-kiosk-menu,
  .tb-offer-grid,
  .tb-oven-row,
  .tb-chant-actions {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tb-root *,
  .tb-root *::before,
  .tb-root *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export const OVERLAY_CSS = THEME_CSS + OVERLAY_ONLY_CSS;
