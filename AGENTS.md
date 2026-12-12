# AGENTS.md

คำแนะนำสำหรับ AI coding agent ที่มาทำงานใน repo นี้ (Claude Code, Codex, Cursor, Antigravity ฯลฯ)

## อ่านก่อนเริ่ม

1. [`README.md`](./README.md) ภาพรวมของ extension และวิธี build
2. [`docs/dev/AI_HANDOFF_SPEC.md`](./docs/dev/AI_HANDOFF_SPEC.md) สเปกเกมเพลย์ที่ตกลงกันไว้ (12 ข้อ และตาราง 3 สาย)
3. [`docs/dev/TECHNICAL_PLAYBOOK.md`](./docs/dev/TECHNICAL_PLAYBOOK.md) วิธีดักปุ่มส่งของแต่ละเว็บ และการฝังกล้อง MediaPipe ใน Manifest V3

## กฎที่ห้ามเปลี่ยนโดยไม่ถามเจ้าของ

- ทำงานเป็น overlay บน `chatgpt.com`, `gemini.google.com`, `claude.ai` เท่านั้น ไม่มีเว็บแยก
- ห้ามแก้หรือเติมข้อความในช่องพิมพ์ของผู้ใช้ ห้าม hijack `fetch` ใช้บอลลูนคำพูดตัวละครแทน
- ไม่หักบุญตอนกดส่ง หักเฉพาะตอน AI กำลังตอบ (ค่าเริ่มต้น 5 ต่อวินาที) ถ้าหมดกลางคันให้กดปุ่ม Stop ของเว็บแล้วล็อกตู้
- บุญและตัวนับใช้ร่วมกันทุกแท็บผ่าน `chrome.storage.local`
- หลังกด "เริ่มรอบเดโม่ใหม่" ข้อความที่ 2 ต้องติดด่านพิเศษทุกครั้ง
- พิมพ์คำบาปแล้วต้องบล็อกใน capture phase โดยข้อความยังอยู่ในช่องพิมพ์
- ต้องเล่นได้ครบแม้ไม่มีกล้องและไมค์

## หน้าตาและข้อความ (สำคัญ)

ธีมคือ "ตู้เติมเงินริมถนน" ตัวตู้สีแดง แผงสีครีม จอ LCD สีเขียว ปุ่มกดมีเงาทึบด้านล่าง คำพูดตัวละครเป็นสลิปใบเสร็จ

- **ห้ามใช้อีโมจิใน UI** ใช้ไอคอนจาก `src/shared/icons.tsx` (`<Icon name="..." />`) ถ้าไม่มีให้วาดเพิ่มในไฟล์นั้น เส้นหนา 2 บนกริด 24
- สีและฟอนต์ใช้ตัวแปรใน `src/shared/theme.css` (`--ink`, `--paper`, `--casing`, `--lcd-bg`, `--accent` ฯลฯ) และคลาสพื้นฐาน `.tb-btn`, `.tb-toggle`, `.tb-lcd`, `.tb-seg`, `.tb-panel`
- ฟอนต์ฝังมาในตัว (`public/fonts`) หน้าของ extension โหลดผ่าน `src/shared/fonts.css` ส่วนบนหน้าแชทโหลดผ่าน `src/shared/fontLoader.ts`
- ภาพประกอบใหม่ใช้สไตล์เดียวกับ `public/assets/*.svg` (เส้นหมึก `#1C1A17` หนา 6 บน viewBox 240 สีแบน มีเงาทึบเยื้อง)
- ข้อความภาษาไทยในหน้าจอ: สั้น เป็นกันเอง ไม่ใช้ขีดยาว (– —) หรือลูกศร (→) และเขียน "ต่างๆ" ติดกัน
- popup ต้องสูงไม่เกิน 600px (ข้อจำกัดของ Chrome)

## โครงสร้างไฟล์หลัก

| ที่อยู่ | หน้าที่ |
|---|---|
| `src/adapters/` | ตัวดักปุ่มส่ง / ตรวจว่ากำลังตอบ / กด Stop ของแต่ละเว็บ |
| `src/content/` | เลเยอร์บนหน้าแชท (Preact ใน Shadow DOM) |
| `src/popup/` | หน้าต่างควบคุมจากไอคอนขวาบน |
| `src/options/` | หน้าตั้งค่าเต็ม |
| `src/setup/` | หน้าตั้งค่าครั้งแรกหลังติดตั้ง |
| `src/camera/` | กระจกกล้อง (iframe บนหน้าแชท และแถบข้าง) |
| `src/shared/` | state, ค่าเริ่มต้น, เสียง, ไอคอน, ธีม |

## เทสก่อนส่งงาน

```bash
npm run build     # typecheck + build ไปที่ dist/
npm run zip       # ได้ release/termboon-ai.zip
```

แล้วโหลด `dist` ใน `chrome://extensions` (Developer mode > Load unpacked) ลองครบทั้ง 3 เว็บ
