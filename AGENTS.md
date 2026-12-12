# AGENTS.md — AI Coding Agent Instructions for TermBoon AI (ตู้เติมบุญ AI)

> **IMPORTANT FOR ANY AI AGENT WORKING IN THIS REPOSITORY:**  
> Before writing or modifying any code, read these two documents completely:
> 1. [`docs/AI_HANDOFF_SPEC.md`](./docs/AI_HANDOFF_SPEC.md) — Locked product requirements, 12 architectural decisions, economy values, and 3-religion gameplay matrix.
> 2. [`docs/TECHNICAL_PLAYBOOK.md`](./docs/TECHNICAL_PLAYBOOK.md) — Exact MV3 architecture, Capture-phase DOM interception for ChatGPT/Gemini/Claude, Shadow DOM Preact setup, bundled MediaPipe WASM camera pattern, and reusable Web Audio synthesizer code.

---

## Core Non-Negotiable Design Rules (Locked with User)

1. **Target Platform:** Chrome Extension (Manifest V3) running an **In-Chat Overlay** directly inside **ChatGPT (`chatgpt.com`), Google Gemini (`gemini.google.com`), and Claude (`claude.ai`)**. There is NO separate standalone web app.
2. **DO NOT Mutate or Append Text to the User's Prompt:**
   - Do **not** append persona instructions to the user's chat input or hijack `fetch`.
   - Instead, render an animated **Character Overlay + Speech Bubble (max 4 short sentences)** right on the chat screen (หลวงพ่อ / คุณพ่อบาทหลวง / พระบิดา Jensen).
   - Select dialogue using **local keyword matching** against the user's prompt text (with fallback random lines per event state: `onSend`, `onStreaming`, `onFinish`, `onLowFaith`, `onSin`). All dialogue banks must be **editable in Extension Settings**.
3. **Faith Point Drain Mechanics (Effort = Streaming Time):**
   - **0 Faith deducted at the moment of pressing Send** (however, sending requires `faith > 0`; if `faith <= 0`, block sending and drop the TermBoon Kiosk lock overlay).
   - Drain **`5` Faith Points per second** (configurable in Settings) **only while the AI is actively streaming/generating** its response.
   - If Faith hits **`0` mid-generation**: automatically **click the host site's "Stop generating" button** immediately and drop the **ตู้เติมบุญ (TermBoon Kiosk) lock overlay** onto the chat input!
4. **Shared Global State + Deterministic Stage Demo Reset:**
   - All tabs across ChatGPT, Gemini, and Claude share **one global Faith balance & prompt counter** in `chrome.storage.local`.
   - Include a prominent **"🎬 เริ่มรอบเดโม่ (Reset Demo)"** button in the Extension Popup that resets `faith = 0`, `promptCount = 0`, and clears locks.
   - **Prompt #2 Deterministic Event:** After a Demo Reset, the **2nd prompt (`promptCount === 1` -> attempting Prompt #2)** MUST **100% deterministically** block sending and trigger the religion-specific mid-screen ritual trial!
5. **Sin Word Interception:**
   - When the user types a sin/complaint keyword (configurable list, e.g., `ผิด`, `มั่ว`, `กาก`, `โง่`, `แก้ใหม่`, `ไม่เวิร์ค`, `ห่วย`, `พัง`) and tries to send:
   - **Block submission in capture phase** (keep their typed text intact inside the chat box so they don't lose it!), trigger a **full-viewport lightning flash + thunder sound**, and spawn **DVD-bouncing clickable penance targets** (บักฮื้อ / ระฆังติดปีก / ชิปซิลิคอน) that evade/bounce around the chat screen until clicked N times.
6. **Hardware Accessibility (Camera, Mic, AND No-Cam/No-Mic Fallbacks):**
   - On install (`chrome.runtime.onInstalled`), open `setup.html` to ask if the machine has a Camera and/or Microphone and request `getUserMedia` permission once on the `chrome-extension://` origin.
   - Mount a floating circular camera mirror (`<iframe src="chrome-extension://.../camera.html" allow="camera; microphone">`) in the corner of the AI chat using **locally bundled MediaPipe HandLandmarker** (two hands together = prayer `+4 faith/sec`; red object/Red Fanta bottle = `+100 faith`). Automatically fall back to `chrome.sidePanel` if iframe camera access fails.
   - Always support **No-Camera & No-Mic rituals** directly in the overlay/kiosk: Spacebar/click knocking (`+3`), anti-copy-paste mantra typing (`+40`, pasting triggers thunder penalty!), hold-button-to-pray, and tap-rhythm chanting.
7. **Visual Assets:**
   - Support a real photo for Jensen Huang at `public/assets/jensen.png` (with fallback stylized graphic if file isn't dropped yet, plus custom image upload override in Extension Settings). Generate/provide transparent PNG/SVG cartoon assets for the other characters and bouncing items.

---

## Recommended Build Order for the AI Agent

Execute in these phases and verify each before moving to the next:

- **Phase 1 — Foundation & Storage Engine:** Vite + TypeScript + Preact + `@crxjs/vite-plugin` scaffold, `chrome.storage.local` reactive store, background service worker, and `Emergency Bypass` kill-switch in Popup.
- **Phase 2 — Site Adapters (`ChatGPT`, `Gemini`, `Claude`):** Capture-phase Enter/Send blocker, draft preservation, streaming detector (`Stop` button observer + DOM mutation fallback), and programmatic `clickStop()`.
- **Phase 3 — Shadow DOM In-Chat Overlay & Kiosk:** Floating mini-kiosk corner widget, full-screen drop-down TermBoon Kiosk lock, character popup + <=4 sentence keyword speech bubble, and Web Audio sound synthesizer.
- **Phase 4 — Per-Religion Passive Disruptions, Prompt #2 Trials & Sin Bouncers:** Canvas incense smoke (wipeable with mouse), dark candle vignette, `OUT OF VRAM` dodging popups, the 3 unique Prompt #2 minigames, Jensen rising animation during AI streaming, and DVD-bouncing sin targets.
- **Phase 5 — Setup Page, Bundled MediaPipe Camera Iframe & Cathedral Reverb Mic:** `setup.html` permission flow, `camera.html` with local `@mediapipe/tasks-vision` WASM + RGB Red Fanta scanner + karaoke mic with `ConvolverNode` reverb + Side Panel fallback.
- **Phase 6 — Settings (`options.html`) & Polish:** Editable economy rates, sin words, character keyword-dialogue editor, custom image uploader (Jensen/characters), and final resilience checks.
