/**
 * โหลดฟอนต์ไทยที่ฝังมากับ extension เข้าไปในหน้าเว็บ AI
 * ใช้ FontFace + ArrayBuffer เพราะ @font-face ใน Shadow DOM ไม่ทำงาน
 * และบางเว็บตั้ง CSP font-src ไว้ ถ้าโหลดไม่ได้จะตกไปใช้ฟอนต์ระบบเงียบๆ
 */
interface FaceDef {
  family: string;
  file: string;
  weight: string;
  range?: string;
}

const FACES: FaceDef[] = [
  {
    family: 'TB Chakra',
    file: 'chakra-thai-600.woff2',
    weight: '600',
    range: 'U+0E01-0E5B, U+200C-200D, U+25CC'
  },
  {
    family: 'TB Chakra',
    file: 'chakra-latin-600.woff2',
    weight: '600',
    range:
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
  },
  {
    family: 'TB Chakra',
    file: 'chakra-thai-700.woff2',
    weight: '700',
    range: 'U+0E01-0E5B, U+200C-200D, U+25CC'
  },
  {
    family: 'TB Chakra',
    file: 'chakra-latin-700.woff2',
    weight: '700',
    range:
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
  },
  {
    family: 'TB Plex Thai',
    file: 'plexthai-thai-400.woff2',
    weight: '400',
    range: 'U+0E01-0E5B, U+200C-200D, U+25CC'
  },
  {
    family: 'TB Plex Thai',
    file: 'plexthai-latin-400.woff2',
    weight: '400',
    range:
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
  },
  {
    family: 'TB Plex Thai',
    file: 'plexthai-thai-600.woff2',
    weight: '600',
    range: 'U+0E01-0E5B, U+200C-200D, U+25CC'
  },
  {
    family: 'TB Plex Thai',
    file: 'plexthai-latin-600.woff2',
    weight: '600',
    range:
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
  },
  {
    family: 'TB Mono',
    file: 'plexmono-400.woff2',
    weight: '400'
  },
  {
    family: 'TB Mono',
    file: 'plexmono-600.woff2',
    weight: '600'
  },
  {
    family: 'TB Seg',
    file: 'dseg7-bold.woff2',
    weight: '700'
  }
];

let started = false;

export function loadBundledFonts(): void {
  if (started || typeof FontFace === 'undefined') return;
  started = true;
  for (const face of FACES) {
    fetch(chrome.runtime.getURL(`fonts/${face.file}`))
      .then((res) => res.arrayBuffer())
      .then((buf) => {
        const ff = new FontFace(face.family, buf, {
          weight: face.weight,
          style: 'normal',
          display: 'swap',
          ...(face.range ? { unicodeRange: face.range } : {})
        });
        return ff.load().then((loaded) => {
          document.fonts.add(loaded);
        });
      })
      .catch(() => {
        // ใช้ฟอนต์ระบบแทน
      });
  }
}
