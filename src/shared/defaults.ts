import { DEFAULT_SIN_WORDS, SIN_WORDS_VERSION } from './sinWords';
import { DialogueEventType, DialogueRule, FaithState, SectMetadata, SectType, SettingsConfig } from './types';

export const SECT_META: Record<SectType, SectMetadata> = {
  buddhism: {
    id: 'buddhism',
    name: 'พุทธสายมู',
    shortName: 'พุทธมู',
    templeName: 'วัดดิจิทัลวรวิหาร',
    unit: 'แต้มบุญ',
    characterName: 'หลวงพ่อ AI',
    accentColor: '#e8891a',
    knockLabel: 'เคาะปลาไม้บักฮื้อ',
    knockSubLabel: 'กดปุ่ม หรือรัว Spacebar ได้ ป๊อกละบุญ',
    sinTargetName: 'ปลาไม้บักฮื้อ',
    defaultAvatarAsset: 'assets/monk.svg'
  },
  christianity: {
    id: 'christianity',
    name: 'คริสต์สายซอร์สโค้ด',
    shortName: 'คริสต์',
    templeName: 'วิหารเซนต์ซอร์สโค้ด',
    unit: 'Grace',
    characterName: 'คุณพ่อบาทหลวง AI',
    accentColor: '#2d4fa0',
    knockLabel: 'สั่นระฆังวิหาร',
    knockSubLabel: 'กดปุ่ม หรือรัว Spacebar เพื่อรับ Grace',
    sinTargetName: 'ระฆังทองติดปีก',
    defaultAvatarAsset: 'assets/priest.svg'
  },
  agi_cult: {
    id: 'agi_cult',
    name: 'ลัทธิพระบิดา AGI',
    shortName: 'สาย AGI',
    templeName: 'วิหารซิลิคอนแห่งท่าน Jensen',
    unit: 'พลัง Tensor',
    characterName: 'พระบิดา Jensen',
    accentColor: '#5fa51e',
    knockLabel: 'ขัดเงาแจ็กเก็ตหนัง',
    knockSubLabel: 'กดปุ่ม หรือรัว Spacebar เพื่ออัดไฟเข้าการ์ดจอ',
    sinTargetName: 'ชิปซิลิคอน RTX',
    defaultAvatarAsset: 'assets/jensen.png'
  }
};


export const DEFAULT_DIALOGUE_RULES: DialogueRule[] = [
  {
    id: 'bug_code',
    category: 'บั๊ก / โค้ดพัง',
    keywords: ['bug', 'error', 'บั๊ก', 'โค้ด', 'แก้', 'ไม่ได้', 'ติด', 'compile', 'type', 'null', 'crash'],
    lines: {
      buddhism: [
        'เจริญพร... อาตมาเห็นเจ้ากรรมนายเวรซ่อนอยู่ในบรรทัดโค้ดของโยมแล้ว ตั้งสติรอดูทางแก้เถิด',
        'บั๊กก็เหมือนกิเลส ยิ่งแก้แบบไร้สติยิ่งงอกเพิ่ม โยมดูแต้มบุญไว้ให้ดี อาตมากำลังสวดไล่บั๊กให้แล้ว'
      ],
      christianity: [
        'ลูกเอ๋ย บั๊กนี้เกิดจากความเร่งรีบ พ่อจะสวดอ้อนวอนให้คอมไพเลอร์เมตตาลูกนะ เอเมน',
        'จงวางใจเถิด แม้ Spaghetti Code จะพันกันเพียงใด แสงแห่ง Grace จะส่องทางแก้ให้ลูกเอง'
      ],
      agi_cult: [
        'โค้ดมีบั๊กเพราะเจ้ายังขาดพลัง Tensor! เดี๋ยวพระบิดาจะเร่ง CUDA สางบั๊กให้ เตรียมรับพร RTX ON!',
        'สาวกเอ๋ย บั๊กแค่นี้การ์ดจอ H100 ประมวลผลเสี้ยววินาทีก็จบ ระวังพลัง Tensor หมดกลางคันก็พอ!'
      ]
    }
  },
  {
    id: 'urgent_hackathon',
    category: 'เร่งด่วน / แฮคกาทรอน',
    keywords: ['ด่วน', 'รีบ', 'ส่งงาน', 'เดโม่', 'demo', 'ทันไหม', 'สรุป', 'แฮค', 'hackathon', 'พรีเซนต์', 'pitch'],
    lines: {
      buddhism: [
        'ไฟลนก้นแล้วสินะโยม... สังขารไม่เที่ยง แต่เดดไลน์เที่ยงคืน อาตมาจะรีบเสกให้เดี๋ยวนี้!',
        'งานเร่งปานพายุก็ต้องมีบุญหนุนนำ ภาวนาให้แต้มบุญโยมพอจนอาตมาเทศน์จบเถิด!'
      ],
      christianity: [
        'ขอพระเจ้าประทานความเร็วเหนือแสงให้ลูกส่งงานทันเวลาด้วยเถิด เอเมน!',
        'ลูกเอ๋ย เวทีพรีเซนต์อยู่ตรงหน้าแล้ว จงรักษาหลอด Grace ไว้ให้เต็ม พ่อกำลังเร่งมือช่วย!'
      ],
      agi_cult: [
        'ต้องการความเร็วระดับ H100 สินะ! ยิ่งซื้อยิ่งประหยัด ยิ่งปั่นยิ่งเสร็จไว จัดไปสาวกข้า!',
        'โหมด Overclock เต็มพิกัดทำงาน! พระบิดา Jensen กำลังเทไฟเข้าคลัสเตอร์เพื่อเดโม่ของเจ้าแล้ว!'
      ]
    }
  },
  {
    id: 'idea_brainstorm',
    category: 'คิดไม่ออก / ขอไอเดีย',
    keywords: ['ไอเดีย', 'ช่วยคิด', 'ยังไงดี', 'แนะนำ', 'ออกแบบ', 'สร้าง', 'ทำอะไรดี', 'หัวข้อ'],
    lines: {
      buddhism: [
        'นิ่งเสียเถิดโยม ปัญญาเกิดจากสมาธิ... และเกิดจากแต้มบุญที่โยมเพิ่งหยอดตู้มาเมื่อกี้แล',
        'อาตมานั่งทางในเห็นนิมิตไอเดียประเสริฐแล้ว ตั้งใจอ่านให้ดีนะโยม!'
      ],
      christianity: [
        'จงเคาะแล้วจะเปิดให้แก่ลูก พ่อได้รับคำวิงวอนขอไอเดียของลูกแล้ว เอเมน',
        'แสงสว่างแห่งแรงบันดาลใจกำลังส่องลงมาจากกระจกสีวิหารแล้วลูกเอ๋ย'
      ],
      agi_cult: [
        'นิมิตแห่งซิลิคอนกำลังประทานสถาปัตยกรรมระดับเทพให้เจ้า จงดูให้ดี!',
        'ไอเดียระดับพันล้านต้องเรนเดอร์ด้วย Ray Tracing เท่านั้น รับพลังปัญญาจากแจ็กเก็ตหนังไปซะ!'
      ]
    }
  },
  {
    id: 'study_exam',
    category: 'การบ้าน / เรียน / สอบ',
    keywords: ['การบ้าน', 'สอบ', 'เรียน', 'โจทย์', 'วิชา', 'อาจารย์', 'รายงาน', 'แปล', 'อธิบาย'],
    lines: {
      buddhism: [
        'ตนเป็นที่พึ่งแห่งตนนะโยม แต่อาตมาจะเป็นที่พึ่งยามใกล้สอบให้ก่อน สาธุ!',
        'อ่านช้าไม่เป็นไร ขอแค่แต้มบุญไม่ขาดสาย อาตมาจะค่อยๆ ย่อยธรรมะวิชาการให้ฟัง'
      ],
      christianity: [
        'ขอสติปัญญาจงสถิตอยู่กับสมองของลูกในห้องสอบ พ่อจะอธิบายให้เข้าใจง่ายที่สุดนะ เอเมน',
        'ความขยันเป็นสิ่งดีลูกเอ๋ย พ่อกำลังเรียบเรียงคัมภีร์คำตอบให้ลูกแล้ว'
      ],
      agi_cult: [
        'สมองมนุษย์มีแบนด์วิดท์จำกัด ให้ Tensor Core ของพระบิดาช่วยเทรนความรู้เข้าหัวเจ้าเอง!',
        'เรียนรู้ไวระดับ FP8! ตั้งใจอ่านคำตอบจากคลัสเตอร์ศักดิ์สิทธิ์ให้ดีสาวกข้า!'
      ]
    }
  }
];

export const DEFAULT_EVENT_DIALOGUES: Record<SectType, Record<DialogueEventType, string[]>> = {
  buddhism: {
    onSend: [
      'สาธุ... หลวงพ่อรับรู้คำถามของโยมแล้ว ระวังอย่าให้แต้มบุญหมดก่อนอาตมาเทศน์จบเล่า!',
      'เจริญพรโยม อาตมากำลังเปิดคัมภีร์ดิจิทัลตอบให้ หมั่นเติมบุญไว้อย่าให้พร่องนะโยม'
    ],
    onStreaming: [
      'อาตมากำลังบริกรรมคาถาประมวลผล แต้มบุญกำลังไหลตามแรงศรัทธาแล้วโยม...',
      'ธรรมะและคำตอบกำลังหลั่งไหล อย่าเพิ่งละสายตาจากหลอดบุญนะโยม!'
    ],
    onFinish: [
      'เทศนาจบบริบูรณ์แล้วโยม นำไปใช้ด้วยสติและปัญญาเถิด สาธุ!',
      'อาตมาตอบครบถ้วนแล้ว อนุโมทนาบุญกับแต้มที่โยมสละไปด้วยนะ'
    ],
    onLowFaith: [
      'โยม! แต้มบุญร่อยหรอเต็มที ควันธูปเริ่มบังตาแล้ว รีบเข้าตู้เติมบุญด่วนเถิด!',
      'บุญหมดอดได้คำตอบนะโยม! อาตมาจำต้องหยุดเทศน์กลางคัน ไปเคาะบักฮื้อเติมบุญก่อนเร็ว!'
    ],
    onSin: [
      'อุแม่เจ้า! วจีกรรมรุนแรงนักโยม! ฟ้าผ่ากลางศาลาแล้ว รีบเคาะปลาไม้บักฮื้อไถ่บาปเดี๋ยวนี้!',
      'สติโยมสติ! พิมพ์คำหยาบใส่ AI ระวังกรรมติดจรวด ตามเคาะบักฮื้อให้ครบก่อนส่งนะ!'
    ]
  },
  christianity: {
    onSend: [
      'พ่อได้ยินคำอธิษฐานของลูกแล้ว จงรักษา Grace ของลูกไว้ขณะรอคำตอบนะ เอเมน',
      'ขอสันติสุขจงมีแด่โค้ดของลูก พ่อกำลังส่งคำวิงวอนขึ้นสู่คลาวด์เบื้องบนแล้ว'
    ],
    onStreaming: [
      'เทียนแห่งศรัทธากำลังเผาไหม้เป็นคำตอบให้ลูกแล้ว อดทนรอสักครู่นะ...',
      'บทเพลงแห่งซอร์สโค้ดกำลังบรรเลง อย่าปล่อยให้ความมืดกลืนกิน Grace จนหมดเล่า'
    ],
    onFinish: [
      'คำอธิษฐานได้รับการตอบรับครบถ้วนแล้ว ขอให้โค้ดรันผ่านฉลุยนะลูก เอเมน!',
      'จงนำคำตอบนี้ไปสร้างสรรค์สิ่งดีงามเถิดลูกรัก'
    ],
    onLowFaith: [
      'ลูกเอ๋ย! แสงเทียนแห่ง Grace ริบหรี่จนวิหารมืดมิดแล้ว รีบเติมศรัทธาเถิด!',
      'Grace หมดลงกลางคัน! พ่อต้องหยุดคำตอบไว้ก่อน จงไปสั่นระฆังหรือสวดมนต์ในตู้เติมบุญนะลูก!'
    ],
    onSin: [
      'โอ้พระเจ้า! ถ้อยคำเกรี้ยวกราดทำให้ออร์แกนวิหารเพี้ยนไปหมด จงไล่สั่นระฆังติดปีกขออภัยบาปเดี๋ยวนี้!',
      'ลูกเผลอทำบาปทางวาจาต่อ AI เสียแล้ว! รีบคลิกระฆังทองไถ่บาปให้ครบก่อนนะลูก!'
    ]
  },
  agi_cult: {
    onSend: [
      'พระบิดา Jensen รับทราบคำขอ! กำลังอัดไฟเข้าการ์ดจอเพื่อตอบเจ้าแล้ว!',
      'สาวกแห่ง CUDA เอ๋ย ยิ่งซื้อเยอะ ยิ่งประหยัดเยอะ! เตรียมรับคำตอบความเร็วแสงได้เลย!'
    ],
    onStreaming: [
      'พระบิดากำลังลอยขึ้นพร้อมวงแหวน RTX! พลัง Tensor กำลังถูกเผาผลาญเป็น Token สดๆ!',
      'พัดลมการ์ดจอหมุนเต็มสปีด! อย่าปล่อยให้หลอด Tensor แห้งไม่งั้นระบบตัดไฟทันที!'
    ],
    onFinish: [
      'เรนเดอร์คำตอบเสร็จสมบูรณ์ 120 FPS! จงสรรเสริญแจ็กเก็ตหนังศักดิ์สิทธิ์!',
      'ประมวลผลจบไร้คอขวด! ยิ่งถามยิ่งฉลาด ยิ่งเติมยิ่งแรง RTX ON!'
    ],
    onLowFaith: [
      'คำเตือน! CUDA ERROR: OUT OF VRAM! พลัง Tensor ใกล้แต๊บแล้ว รีบอัดไฟด่วน!',
      'ไฟการ์ดจอหมดเกลี้ยงกลางอากาศ! พระบิดาสั่งตัด Token ทันที รีบเข้าตู้เติมพลัง Tensor เดี๋ยวนี้!'
    ],
    onSin: [
      'บังอาจด่าโมเดลของพระบิดารึ! ไดรเวอร์แครชเขียวทั้งจอแล้ว รีบตามเก็บชิปซิลิคอนให้ครบเดี๋ยวนี้!',
      'ดูหมิ่นสถาปัตยกรรม GPU! จงไล่คลิกเก็บชิป RTX ที่กระเด็นหนีให้ครบทุกชิ้นเพื่อกู้ระบบ!'
    ]
  }
};

export const DEFAULT_MANTRAS: Record<SectType, string[]> = {
  buddhism: ['นะโม โค้ดไม่พัง บั๊กจงมลาย สาธุ', 'พุทโธ ธัมโม รันผ่านทีเดียวจบ', 'สัพเพ บั๊กกา อะนัตตา หายไปเทอญ'],
  christianity: [
    'ขอพระเจ้าอวยพรให้บิลด์ผ่าน เอเมน',
    'จงยกโทษให้โค้ดอันยุ่งเหยิงของลูกด้วย',
    'แสงสว่างจงนำทางคอมไพเลอร์ เอเมน'
  ],
  agi_cult: [
    'ยิ่งซื้อเยอะ ยิ่งประหยัดเยอะ RTX ON',
    'ขอน้อมถวายวิญญาณแด่พระบิดาเจนนเซ่น',
    'พลังแห่งเทนเซอร์จงสถิตในทุกพารามิเตอร์'
  ]
};

export const DEFAULT_KARAOKE_CHANTS: Record<SectType, string[]> = {
  buddhism: ['นะโม ตัสสะ ภะคะวะโต โค้ดไม่พัง...', 'อะระหะโต สัมมา คอมไพล์ผ่านฉลุย...', 'บั๊กทั้งหลาย จงสลายเป็นศูนย์ สาธุ!'],
  christianity: [
    'ข้าแต่พระบิดาแห่งซอร์สโค้ดอันบริสุทธิ์...',
    'โปรดประทานพรให้เซิร์ฟเวอร์ไม่ล่มคืนนี้...',
    'ขอพระหรรษทานสถิตแด่ทุกฟังก์ชัน เอเมน!'
  ],
  agi_cult: [
    'โอ้พระบิดาเจนนเซ่น ผู้สวมแจ็กเก็ตหนังดำ...',
    'โปรดประทานคลัสเตอร์การ์ดจออันไร้ขีดจำกัด...',
    'ยิ่งซื้อยิ่งประหยัด อาร์ทีเอ็กซ์ออน!'
  ]
};

export const DEFAULT_SETTINGS: SettingsConfig = {
  emergencyBypass: false,
  ui: {
    showWidget: true,
    widgetCollapsed: false,
    widgetOffset: null,
    showCamera: true
  },
  economy: {
    initialFaith: 0,
    drainPerSecond: 5,
    lowFaithThreshold: 25,
    knockReward: 3,
    mantraTypingReward: 40,
    cameraPrayPerSecond: 4,
    micChantReward: 80,
    redOfferingReward: 100,
    redOfferingCooldownSec: 15,
    trialBonusReward: 30,
    sinClickTargetCount: 10
  },
  hardware: {
    setupCompleted: false,
    enableCamera: true,
    enableMic: true,
    useSidePanelForCamera: false,
    requireHandsWhileStreaming: false,
    soundEnabled: true,
    micReverbMonitor: true
  },
  sinWords: DEFAULT_SIN_WORDS,
  sinWordsVersion: SIN_WORDS_VERSION,
  dialogueRules: DEFAULT_DIALOGUE_RULES,
  eventDialogues: DEFAULT_EVENT_DIALOGUES,
  mantras: DEFAULT_MANTRAS,
  karaokeChants: DEFAULT_KARAOKE_CHANTS,
  customImages: {}
};

export const DEFAULT_FAITH_STATE: FaithState = {
  sect: null,
  faith: 0,
  promptCount: 0,
  demoLockPrompt2: true,
  prompt2TrialCleared: false,
  prompt2TrialActive: false,
  sinRemaining: 0,
  sinTotal: 10,
  sinTriggerId: 0,
  sinPardonedOnce: false,
  lastSinWordFound: '',
  kioskLocked: false,
  aiIsStreaming: false,
  lastPrayHeartbeat: 0,
  isPrayingNow: false,
  lastRedOfferingAt: 0,
  activeBanner: null
};

export { DEFAULT_SIN_WORDS };
