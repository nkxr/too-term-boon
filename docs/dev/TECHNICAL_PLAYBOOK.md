# 🛠️ Technical Architecture & MV3 Implementation Playbook

เอกสารคู่มือทางเทคนิคสำหรับ AI Agent ที่จะลงมือเขียนโค้ด **TermBoon AI Chrome Extension** บนเครื่องคอมหลัก รวบรวมวิธีแก้ปัญหาเฉพาะทางของ Chrome Manifest V3, Shadow DOM, MediaPipe Offline WASM และการดัก DOM ของ ChatGPT / Gemini / Claude

---

## 1. โครงสร้างโฟลเดอร์โปรเจกต์ที่แนะนำ

```text
termboon-chrome-extension/
├── AGENTS.md                        # กฎเหล็กและลำดับเฟสสำหรับ AI Agent
├── README.md                        # คู่มือติดตั้งและบทซ้อมเดโม่บนเวที
├── package.json                     # Vite + Preact + TypeScript + @crxjs/vite-plugin + @mediapipe/tasks-vision
├── manifest.json                    # Chrome Extension Manifest V3
├── vite.config.ts                   # ตั้งค่า multi-page (setup.html, camera.html, sidepanel.html) + CRXJS
├── tsconfig.json
├── public/
│   ├── assets/
│   │   ├── jensen.png               # ทีมนำรูปจริงของ Jensen Huang พื้นใสมาวางที่นี่! (มี SVG fallback ให้ถ้ายังไม่มีไฟล์)
│   │   ├── monk.png                 # ภาพการ์ตูนหลวงพ่อ AI พื้นใส
│   │   ├── priest.png               # ภาพการ์ตูนคุณพ่อบาทหลวงพื้นใส
│   │   └── kiosk-icon-128.png
│   └── mediapipe/                   # คัดลอกไฟล์ wasm/ และ hand_landmarker.task มาไว้ในนี้ตอน postinstall/build
│       ├── wasm/
│       └── hand_landmarker.task
└── src/
    ├── shared/
    │   ├── types.ts                 # FaithState, SettingsConfig, SectType, DialogueRule
    │   ├── defaults.ts              # ค่าเริ่มต้นเศรษฐกิจบุญ, คลังคำพูด 3 ศาสนา, รายการคำบาป
    │   ├── storage.ts               # Wrapper ครอบ chrome.storage.local + onChanged listener ซิงค์ทุกแท็บ
    │   ├── dialogueMatcher.ts       # จับคู่ Keyword ในข้อความผู้ใช้ -> คืนประโยคตัวละคร <= 4 ประโยค
    │   └── soundSynth.ts            # Web Audio API สังเคราะห์เสียงบักฮื้อ ระฆัง ตู้บุญเติม ฟ้าผ่า (ไม่ต้องพึ่งไฟล์ MP3)
    ├── background/
    │   └── service-worker.ts        # เปิด setup.html ตอนติดตั้งครั้งแรก, จัดการเปิด Side Panel fallback, tick หักบุญ
    ├── adapters/
    │   ├── types.ts                 # Interface: SiteAdapter { name, getPromptText, blockAndInterceptSend, isStreaming, clickStop }
    │   ├── chatgpt.ts               # Adapter สำหรับ chatgpt.com
    │   ├── gemini.ts                # Adapter สำหรับ gemini.google.com
    │   ├── claude.ts                # Adapter สำหรับ claude.ai
    │   └── index.ts                 # เลือก Adapter ตาม location.hostname
    ├── content/
    │   ├── main.tsx                 # สร้าง Host div + ShadowRoot (z-index: 2147483646) + mount Preact Overlay
    │   ├── OverlayApp.tsx           # ตัวคุมสถานะทั้งหมดบนหน้าแชท
    │   └── components/
    │       ├── MiniKioskWidget.tsx  # ตู้เติมบุญจิ๋วมุมจอ แสดงหลอดบุญสด + กดเปิดตู้ใหญ่
    │       ├── KioskLockModal.tsx   # ตู้เติมบุญใหญ่หล่นลงมาล็อกหน้าแชทตอนบุญ = 0 (เคาะ/พิมพ์สวด/ปุ่มพนมค้าง)
    │       ├── CharacterBubble.tsx  # ตัวละครลอยขึ้นมา + บอลลูนคำพูด <= 4 ประโยค + Jensen ลอยขึ้นตอน AI พิมพ์!
    │       ├── PassiveHauntCanvas.tsx # Canvas ควันธูปปัดด้วยเมาส์ได้ / แสงเทียน Vignette / OUT OF VRAM เด้งหนี
    │       ├── SecondPromptTrial.tsx  # ด่านบังคับครั้งที่ 2 แยก 3 ศาสนา (ปักธูปแก้บน / ตู้สารภาพบาป / ลาก RTX เข้าเตาอบ)
    │       ├── SinBouncerLayer.tsx  # ฟ้าผ่า + ของเด้งหนีเมาส์แบบโลโก้ DVD ตอนพิมพ์คำด่า AI
    │       └── CameraBubbleFrame.tsx # กรอบกลมมุมจอฝัง iframe camera.html
    ├── camera/
    │   ├── camera.html              # รันบน origin chrome-extension:// เพื่อใช้ WASM MediaPipe + กล้อง + ไมค์
    │   └── camera.tsx               # จับมือพนม 2 ข้าง + สแกนสีน้ำแดง RGB + คาราโอเกะไมค์เสียงก้อง ConvolverNode
    ├── setup/
    │   ├── setup.html               # เปิดครั้งแรกตอนลง Extension: ถามมีกล้อง/ไมค์ไหม + ขอสิทธิ์ getUserMedia 1 ครั้ง
    │   └── setup.tsx
    ├── popup/
    │   ├── popup.html               # ปุ่ม "🎬 เริ่มรอบเดโม่", สลับศาสนาไว, เปิด Side Panel กล้อง, Emergency Bypass!
    │   └── popup.tsx
    └── options/
        ├── options.html             # หน้า Settings เต็ม: แก้อัตราหัก/เพิ่มบุญ, แก้คำบาป, แก้บทพูดตาม Keyword, อัปโหลดรูปทับ
        └── options.tsx
```

---

## 2. เทคนิคดักจับ DOM ของทั้ง 3 เว็บ AI (Capture-Phase Interception)

### กฎสำคัญในการดักปุ่มส่ง (ห้ามข้อความหาย!)
เว็บ ChatGPT (ProseMirror), Claude (ProseMirror) และ Gemini (Quill / Rich Text `contenteditable`) ผูก Event Listener ไว้ที่ระดับ Editor/Form หากเราดักด้วย `bubble` phase ปกติ ข้อความจะถูกส่งออกไปก่อน!
* **ต้องดักที่ `window.addEventListener('keydown', handler, true)` และ `window.addEventListener('click', handler, true)` (`pointerdown` ด้วยสำหรับบางปุ่ม) ในโหมด `capture = true` เสมอ!**
* เมื่อตรวจพบการกด `Enter` (โดยไม่ได้กด `Shift+Enter` และไม่ได้อยู่ในช่วงพิมพ์ภาษาไทยค้าง ` !event.isComposing`) ในช่องแชท หรือคลิกที่ปุ่ม Send:
  1. อ่านข้อความปัจจุบันจากช่องพิมพ์ (`promptText`)
  2. เช็กเงื่อนไขตามลำดับ:
     - `settings.emergencyBypass === true` -> ปล่อยผ่านทันที!
     - `!state.sect` -> `e.preventDefault(); e.stopImmediatePropagation();` เปิดหน้าเลือกศาสนา
     - `containsSinWord(promptText)` -> บล็อกการส่ง! (`preventDefault` + `stopImmediatePropagation` ข้อความยังค้างในช่องพิมพ์!) -> สั่งฟ้าผ่า + ปล่อยของเด้งหนีเมาส์ 10 ชิ้น
     - `state.demoLockPrompt2 && state.promptCount === 1 && !state.prompt2TrialCleared` -> บล็อกการส่ง! -> เปิดด่านบังคับครั้งที่ 2 ประจำศาสนา
     - `state.faith <= 0` -> บล็อกการส่ง! -> ตู้เติมบุญหล่นลงมาล็อกหน้าแชท
  3. **เมื่อผ่านทุกเงื่อนไข:**
     - บันทึก `promptCount += 1` (และรีเซ็ต `prompt2TrialCleared = false` หลังส่งครั้งที่ 2 สำเร็จ)
     - เรียก `dialogueMatcher(promptText, state.sect)` เพื่อเด้งตัวละครพร้อมบอลลูนคำพูด `<= 4` ประโยค
     - ปล่อยให้ Event วิ่งต่อไปหาเว็บ AI ตามปกติโดย **ไม่แตะต้องข้อความในช่องพิมพ์แม้แต่อักขระเดียว!**

### ตาราง Multi-Fallback Selectors สำหรับ 3 เว็บ (อัปเดตเผื่อ DOM เปลี่ยน)

> **คำแนะนำ:** ในแต่ละ Adapter ให้วนเช็ก Selector เป็น Array จากเฉพาะเจาะจงไปหากว้างเสมอ และใส่ `data-termboon-debug` log เปิดดูใน Console ได้

#### 1. ChatGPT (`chatgpt.com`)
* **ช่องพิมพ์ (Editor):** `#prompt-textarea`, `[contenteditable="true"][id*="prompt"]`, `main form [contenteditable="true"]`, `main form textarea`
* **ปุ่มส่ง (Send Button):** `button[data-testid="send-button"]`, `form button[aria-label*="Send"]`
* **ปุ่มหยุด & สถานะกำลังพิมพ์ (Stop / Streaming):**
  * `button[data-testid="stop-button"]`, `button[aria-label*="Stop streaming"]`, `button[aria-label*="Stop generating"]`
  * หากปุ่มเหล่านี้อยู่ใน DOM และ `!btn.disabled` แปลว่า **`isStreaming() === true`**!

#### 2. Claude (`claude.ai`)
* **ช่องพิมพ์ (Editor):** `div.ProseMirror[contenteditable="true"]`, `fieldset [contenteditable="true"]`, `[aria-label*="Write your prompt"][contenteditable="true"]`
* **ปุ่มส่ง (Send Button):** `button[aria-label*="Send Message"]`, `button[aria-label="Send message"]`, `fieldset button[type="button"]:has(svg)` (เช็กคู่กับว่าไม่ใช่ปุ่มแนบไฟล์)
* **ปุ่มหยุด & สถานะกำลังพิมพ์ (Stop / Streaming):**
  * `button[aria-label*="Stop Response"]`, `button[aria-label*="Stop response"]`, `[data-is-streaming="true"]`

#### 3. Google Gemini (`gemini.google.com`)
* **ช่องพิมพ์ (Editor):** `rich-textarea .ql-editor[contenteditable="true"]`, `div[contenteditable="true"][role="textbox"]`, `textarea[aria-label*="prompt"]`
* **ปุ่มส่ง (Send Button):** `button.send-button`, `button[aria-label*="Send message"]`, `button[aria-label*="ส่งข้อความ"]`
* **ปุ่มหยุด & สถานะกำลังพิมพ์ (Stop / Streaming):**
  * `button[aria-label*="Stop response"]`, `button[aria-label*="หยุดการตอบ"]`, `.send-button-container button.stop`, หรือตรวจ `MutationObserver` ในโหนด `message-content` เมื่อมีการเปลี่ยนแปลงข้อความต่อเนื่องเกิน 300ms

### ลูปหักแต้มบุญขณะ AI กำลังพิมพ์ (`Streaming Drain Loop`)
* รัน `setInterval` ทุก `250ms` ใน Content Script ของแท็บที่กำลังโฟกัส/กำลัง Stream:
* ถ้า `adapter.isStreaming() === true`:
  * ตั้งสถานะ `aiIsTyping = true` (ถ้าเป็นนิกาย `agi_cult` -> เลื่อนภาพ **พระบิดา Jensen + รัศมี RTX** ขึ้นมาจากขอบล่างจอ!)
  * ถ้าเปิด **"โหมดบังคับพนมมือค้างขณะ AI พิมพ์"** และ `Date.now() - state.lastPrayHeartbeat > 2500`:
    * เรียก `adapter.clickStop()` ทันที! + เด้งตัวละครดุว่า *"ศรัทธาขาดตอน! เจ้าเอามือลงกลางคัน!"*
  * หักแต้มบุญ `5 / 4 = 1.25` บุญต่อ `250ms` (`5 บุญ/วินาที`, เก็บทศนิยมใน state แต่แสดงผล `Math.ceil(faith)`)
  * **ทันทีที่ `state.faith <= 0`:**
    1. ตั้ง `state.faith = 0`
    2. เรียก **`adapter.clickStop()`** ทันที!
    3. เด้งตัวละครพูดบทบุญหมด + ปล่อย **ตู้เติมบุญหล่นลงมาล็อกกลางหน้าแชท!**

---

## 3. วิธีทำกล้อง MediaPipe & ไมค์เสียงก้องใน Manifest V3 แบบไม่ติด CSP 100%

### ปัญหาที่ต้องระวังใน Chrome MV3:
1. Content Script ที่รันบนเว็บ `chatgpt.com` จะติด CSP ของเว็บนั้น และ MV3 ห้ามโหลดสคริปต์จาก `https://cdn.jsdelivr.net`!
2. `<iframe src="chrome-extension://<id>/camera.html">` ที่ฝังบนเว็บอื่น ถ้ายังไม่เคยได้สิทธิ์กล้องมาก่อน Chrome บางเวอร์ชันจะเงียบไม่เด้ง Popup ขอสิทธิ์กล้อง

### วิธีแก้ที่เสถียร 100%:
1. **ใน `manifest.json`:**
   ```json
   "content_security_policy": {
     "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';"
   },
   "permissions": ["storage", "sidePanel"],
   "web_accessible_resources": [
     {
       "resources": ["camera.html", "assets/*", "mediapipe/*"],
       "matches": ["https://chatgpt.com/*", "https://gemini.google.com/*", "https://claude.ai/*"]
     }
   ]
   ```
   *(สำคัญมาก: ต้องมี `'wasm-unsafe-eval'` เพื่อให้ MediaPipe HandLandmarker รัน WASM ใน `camera.html` ได้!)*
2. **คัดลอกไฟล์ MediaPipe ไว้ใน Extension (`public/mediapipe/`):**
   * ติดตั้ง `@mediapipe/tasks-vision` ใน `package.json`
   * ก๊อปโฟลเดอร์ `node_modules/@mediapipe/tasks-vision/wasm` ไปไว้ที่ `public/mediapipe/wasm` และดาวน์โหลดไฟล์โมเดล `hand_landmarker.task` (~7.5MB) วางไว้ที่ `public/mediapipe/hand_landmarker.task`
   * เรียกใช้งานแบบ Offline 100%:
     ```ts
     const vision = await FilesetResolver.forVisionTasks(chrome.runtime.getURL('mediapipe/wasm'));
     const handLandmarker = await HandLandmarker.createFromOptions(vision, {
       baseOptions: { modelAssetPath: chrome.runtime.getURL('mediapipe/hand_landmarker.task') },
       numHands: 2,
       runningMode: 'VIDEO'
     });
     ```
3. **First-Run `setup.html` + `SidePanel` Fallback:**
   * ตอนลง Extension ครั้งแรก `service-worker.ts` สั่ง `chrome.tabs.create({ url: 'setup.html' })`
   * หน้า `setup.html` ให้ผู้ใช้กดเลือกว่า **[เครื่องนี้มีกล้อง / มีไมค์ / ไม่มีกล้อง-ใช้โหมดคีย์บอร์ด]** และมีปุ่ม **"กดอนุญาตกล้องและไมค์ 1 ครั้ง"** ซึ่งเรียก `navigator.mediaDevices.getUserMedia` บน origin `chrome-extension://` โดยตรง!
   * เมื่ออนุญาตครั้งเดียวแล้ว กรอบกล้องกลม `<iframe src="chrome-extension://.../camera.html" allow="camera; microphone">` ที่มุมขวาล่างของ ChatGPT / Gemini / Claude จะเปิดกล้องติดทันทีทุกครั้ง! และถ้าเกิด `NotAllowedError` ใน iframe ให้ขึ้นปุ่มสลับไปเปิดกล้องใน `chrome.sidePanel.open(...)` แทนได้ในคลิกเดียว

---

## 4. อัลกอริทึมตรวจจับท่าพนมมือ, ของเซ่นสีแดง และเสียงสังเคราะห์ (พร้อมยกไปใช้)

### 4.1 ตรวจจับท่าพนมมือ (2 Hands Prayer Pose)
เมื่อ `handLandmarker.detectForVideo(video, performance.now())` คืนค่า `landmarks` ครบ 2 มือ:
```ts
const wristDist = Math.hypot(landmarks[0][0].x - landmarks[1][0].x, landmarks[0][0].y - landmarks[1][0].y);
const palmDist  = Math.hypot(landmarks[0][9].x - landmarks[1][9].x, landmarks[0][9].y - landmarks[1][9].y);
const isPraying = wristDist < 0.24 || palmDist < 0.20;
```
เมื่อ `isPraying === true` ให้วาดวงรัศมีสีทองรอบมือ อัปเดต `lastPrayHeartbeat = Date.now()` และบวกบุญ `+4/วินาที`

### 4.2 สแกนของเซ่นไหว้สีแดงสด (เช่น ขวดน้ำแดงแฟนต้า)
ไม่ต้องใช้โมเดล Object Detection หนักๆ แค่อ่าน Pixel กลางภาพจาก `<canvas>` ทุก 100ms:
```ts
// นับสัดส่วนพิกเซลสีแดงสดกลางเฟรมกล้อง
let redPixels = 0, sampled = 0;
for (let i = 0; i < data.length; i += 16) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  if (r > 165 && r > g * 1.65 && r > b * 1.65) redPixels++;
  sampled++;
}
const isHoldingRedOffering = (redPixels / sampled) > 0.065; // ค้างครบ 1.5 วินาที -> +100 บุญ!
```

### 4.3 Web Audio Synthesizer (เสียงบักฮื้อ / ระฆัง / ฟ้าผ่า / ไมค์เอคโค่ก้องวิหาร)
ใช้โค้ดสังเคราะห์เสียงด้วย `AudioContext` ล้วน ไม่ต้องโหลดไฟล์เสียงภายนอก:
```ts
// 1. เสียงเคาะปลาไม้บักฮื้อ "ป๊อก!"
export function playWoodenFish(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + 0.065);
  g.gain.setValueAtTime(0.35, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
  osc.connect(g).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.1);
}

// 2. สร้าง Cathedral Reverb Impulse สำหรับไมค์สวดมนต์เสียงก้องออกลำโพง
export function createCathedralReverb(ctx: AudioContext, duration = 2.6, decay = 2.4) {
  const length = ctx.sampleRate * duration;
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}
```
