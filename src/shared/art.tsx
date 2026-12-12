/**
 * ภาพประกอบเล็กๆ ที่ใช้ในด่านพิเศษ (วาดเป็น SVG ในโค้ด ไม่ต้องโหลดไฟล์)
 * สไตล์เดียวกับตัวละคร: เส้นหมึกหนา สีแบน
 */
const INK = '#1C1A17';

export function SodaBottleArt({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <path
        d="M27 6h10v8c0 3 6 6 6 13v28a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V27c0-7 6-10 6-13z"
        fill="#D92B1E"
        stroke={INK}
        stroke-width="3"
      />
      <rect x="26" y="3" width="12" height="5" rx="1.5" fill="#E8A317" stroke={INK} stroke-width="3" />
      <rect x="21" y="32" width="22" height="13" fill="#FBF7EE" stroke={INK} stroke-width="3" />
      <path d="M26 38.5h12" stroke="#D92B1E" stroke-width="3" />
      <path d="M26 20c-1.5 2-2 4-2 7" stroke="#FF8A7A" stroke-width="3" />
      <path d="M41 1l-5 17" stroke={INK} stroke-width="3" />
      <path d="M41 1l-5 17" stroke="#F2F2F2" stroke-width="1.2" />
    </svg>
  );
}

export function PigHeadArt({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <path d="M12 16l-4-10 13 6M52 16l4-10-13 6" fill="#F2A7A0" stroke={INK} stroke-width="3" />
      <ellipse cx="32" cy="34" rx="22" ry="20" fill="#F7BDB6" stroke={INK} stroke-width="3" />
      <ellipse cx="32" cy="41" rx="11" ry="8" fill="#EE958C" stroke={INK} stroke-width="3" />
      <circle cx="28" cy="41" r="2" fill={INK} />
      <circle cx="36" cy="41" r="2" fill={INK} />
      <path d="M21 28q3-3 6 0M37 28q3-3 6 0" stroke={INK} stroke-width="3" />
      <rect x="8" y="53" width="48" height="7" rx="3.5" fill="#E8A317" stroke={INK} stroke-width="3" />
    </svg>
  );
}

export function GarlandArt({ size = 64 }: { size?: number }) {
  const beads = [
    [12, 14],
    [10, 24],
    [12, 34],
    [17, 43],
    [25, 49],
    [32, 51],
    [39, 49],
    [47, 43],
    [52, 34],
    [54, 24],
    [52, 14]
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <path d="M12 14C4 30 16 52 32 52S60 30 52 14" stroke={INK} stroke-width="3" />
      {beads.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="5.5"
          fill={i % 3 === 1 ? '#F7D46A' : '#E8891A'}
          stroke={INK}
          stroke-width="2.5"
        />
      ))}
      <path d="M28 54l-3 8M36 54l3 8" stroke="#C8241C" stroke-width="3" />
      <circle cx="32" cy="55" r="4" fill="#C8241C" stroke={INK} stroke-width="2.5" />
    </svg>
  );
}

export function GpuCardArt({ width = 220 }: { width?: number }) {
  return (
    <svg
      width={width}
      height={width * 0.42}
      viewBox="0 0 220 92"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <rect x="9" y="11" width="200" height="72" rx="8" fill={INK} />
      <rect x="5" y="7" width="200" height="72" rx="8" fill="#2A2C2E" stroke={INK} stroke-width="3" />
      <path d="M5 66h200" stroke="#5FA51E" stroke-width="4" />
      {[58, 150].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="38" r="24" fill="#151617" stroke={INK} stroke-width="3" />
          <circle cx={cx} cy="38" r="22" stroke="#4A4C4F" stroke-width="2" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path
              key={a}
              d={`M${cx} 38 q8 -6 4 -18`}
              stroke="#6B6E72"
              stroke-width="3"
              transform={`rotate(${a} ${cx} 38)`}
            />
          ))}
          <circle cx={cx} cy="38" r="5" fill="#5FA51E" stroke={INK} stroke-width="2" />
        </g>
      ))}
      <rect x="26" y="79" width="150" height="9" fill="#E8A317" stroke={INK} stroke-width="3" />
    </svg>
  );
}

export function OvenArt({ baked = false, size = 180 }: { baked?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size * 0.82}
      viewBox="0 0 180 148"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <rect x="10" y="10" width="166" height="134" rx="10" fill={INK} />
      <rect x="4" y="4" width="166" height="134" rx="10" fill="#E9E3D6" stroke={INK} stroke-width="4" />
      <rect x="4" y="4" width="166" height="28" rx="10" fill="#CFC6B4" stroke={INK} stroke-width="4" />
      {[30, 56, 82].map((x) => (
        <circle key={x} cx={x} cy="18" r="7" fill="#FBF7EE" stroke={INK} stroke-width="3" />
      ))}
      <rect x="112" y="11" width="46" height="14" rx="3" fill="#B7C59A" stroke={INK} stroke-width="3" />
      <rect
        x="18"
        y="44"
        width="138"
        height="80"
        rx="8"
        fill={baked ? '#F39A2B' : '#3A3530'}
        stroke={INK}
        stroke-width="4"
      />
      {baked && (
        <>
          <rect x="40" y="82" width="94" height="22" rx="4" fill="#2A2C2E" stroke={INK} stroke-width="3" />
          <path d="M40 98h94" stroke="#5FA51E" stroke-width="3" />
          <path
            d="M60 74c4-8-4-10 0-18M87 74c4-8-4-10 0-18M114 74c4-8-4-10 0-18"
            stroke="#FFE2A8"
            stroke-width="3"
          />
        </>
      )}
      <path d="M30 56h114" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="4" />
    </svg>
  );
}

export function IncensePotArt({ lit = 0 }: { lit?: number }) {
  // กระถางธูปทอง มีธูปปักตามจำนวนที่จุดแล้ว
  const xs = [64, 90, 116];
  return (
    <svg
      width="180"
      height="150"
      viewBox="0 0 180 150"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      {xs.map((x, i) =>
        i < lit ? (
          <g key={x}>
            <path d={`M${x} 30 V96`} stroke={INK} stroke-width="6" />
            <path d={`M${x} 30 V96`} stroke="#C8241C" stroke-width="3" />
            <circle cx={x} cy="28" r="4" fill="#F39A2B" stroke={INK} stroke-width="2" />
            <path d={`M${x} 22c-6-6 6-10 0-18`} stroke="#B9B2A4" stroke-width="2.5" class="tb-smoke-wisp" />
          </g>
        ) : null
      )}
      <path d="M22 92h136l-12 42a8 8 0 0 1-8 6H42a8 8 0 0 1-8-6z" fill={INK} transform="translate(5 4)" />
      <path
        d="M22 92h136l-12 42a8 8 0 0 1-8 6H42a8 8 0 0 1-8-6z"
        fill="#E8A317"
        stroke={INK}
        stroke-width="4"
      />
      <rect x="16" y="84" width="148" height="14" rx="7" fill="#F7D46A" stroke={INK} stroke-width="4" />
      <path d="M58 116h64" stroke="#B87A0A" stroke-width="4" />
    </svg>
  );
}
