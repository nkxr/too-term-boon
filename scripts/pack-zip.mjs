// รวมโฟลเดอร์ dist เป็นไฟล์ zip พร้อมแจก (ใช้ติดตั้งแบบ Load unpacked หรืออัปโหลดขึ้น Web Store)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const outDir = path.join(root, 'release');
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

if (!fs.existsSync(path.join(dist, 'manifest.json'))) {
  console.error('[pack-zip] ยังไม่มี dist ให้รัน npm run build ก่อน');
  process.exit(1);
}
if (!fs.existsSync(path.join(dist, 'mediapipe', 'hand_landmarker.task'))) {
  console.warn('[pack-zip] คำเตือน: ไม่มีไฟล์โมเดลจับมือ กล้องจะจับท่าพนมมือไม่ได้');
}

fs.mkdirSync(outDir, { recursive: true });
const zip = new AdmZip();
// ใส่ไว้ในโฟลเดอร์ termboon-ai เพื่อให้คนแตก zip แล้วได้โฟลเดอร์เดียวพร้อมเลือก
zip.addLocalFolder(dist, 'termboon-ai');
const versioned = path.join(outDir, `termboon-ai-v${version}.zip`);
const latest = path.join(outDir, 'termboon-ai.zip');
zip.writeZip(versioned);
fs.copyFileSync(versioned, latest);
const mb = (fs.statSync(versioned).size / 1024 / 1024).toFixed(1);
console.log(`[pack-zip] ได้ไฟล์ ${path.relative(root, versioned)} (${mb} MB) และ release/termboon-ai.zip`);
