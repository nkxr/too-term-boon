import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcWasmDir = path.join(rootDir, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const destMediapipeDir = path.join(rootDir, 'public', 'mediapipe');
const destWasmDir = path.join(destMediapipeDir, 'wasm');
const destModelPath = path.join(destMediapipeDir, 'hand_landmarker.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

fs.mkdirSync(destWasmDir, { recursive: true });

// ใช้แค่ไฟล์ SIMD ชุดเดียว (Chrome / Edge รุ่นปัจจุบันรองรับ SIMD หมดแล้ว)
// ไม่ก๊อปชุด nosimd และชุด module เพราะไม่ได้ใช้และทำให้ไฟล์ zip ใหญ่ขึ้นราว 22 MB
const WASM_FILES = ['vision_wasm_internal.js', 'vision_wasm_internal.wasm'];

if (fs.existsSync(srcWasmDir)) {
  for (const file of fs.readdirSync(destWasmDir)) {
    if (!WASM_FILES.includes(file)) fs.rmSync(path.join(destWasmDir, file), { force: true });
  }
  for (const file of WASM_FILES) {
    fs.copyFileSync(path.join(srcWasmDir, file), path.join(destWasmDir, file));
  }
  console.log('[prepare-mediapipe] Copied WASM files to public/mediapipe/wasm');
} else {
  console.warn('[prepare-mediapipe] Warning: node_modules/@mediapipe/tasks-vision/wasm not found.');
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const tmp = `${dest}.tmp`;
    const file = fs.createWriteStream(tmp);
    https
      .get(url, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          fs.rmSync(tmp, { force: true });
          downloadFile(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          file.close();
          fs.rmSync(tmp, { force: true });
          reject(new Error(`HTTP ${res.statusCode} when downloading ${url}`));
          return;
        }
        res.pipe(file);
        file.on('finish', () => {
          file.close(() => {
            fs.renameSync(tmp, dest);
            resolve();
          });
        });
      })
      .on('error', (err) => {
        file.close();
        fs.rmSync(tmp, { force: true });
        reject(err);
      });
  });
}

if (!fs.existsSync(destModelPath) || fs.statSync(destModelPath).size < 1_000_000) {
  console.log('[prepare-mediapipe] Downloading hand_landmarker.task...');
  try {
    await downloadFile(MODEL_URL, destModelPath);
    const sizeMb = (fs.statSync(destModelPath).size / (1024 * 1024)).toFixed(2);
    console.log(`[prepare-mediapipe] Downloaded hand_landmarker.task (${sizeMb} MB)`);
  } catch (err) {
    console.warn('[prepare-mediapipe] Could not download hand_landmarker.task:', err.message);
    console.warn(
      '[prepare-mediapipe] ไม่มีไฟล์โมเดลจับมือ: กล้องจะจับท่าพนมมือไม่ได้ (ชูขวดน้ำแดงยังใช้ได้)\n' +
        `  ดาวน์โหลดเองจาก ${MODEL_URL}\n  แล้ววางไว้ที่ public/mediapipe/hand_landmarker.task จากนั้น build ใหม่`
    );
    if (process.env.CI) process.exit(1);
  }
} else {
  console.log('[prepare-mediapipe] hand_landmarker.task already exists.');
}
