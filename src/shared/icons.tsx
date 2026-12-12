import { JSX } from 'preact';

/**
 * ชุดไอคอนเส้นของตู้เติมบุญ (วาดเองทั้งหมด ใช้แทนอีโมจิ)
 * กริด 24x24 เส้นหนา 2 ปลายมน สีตาม currentColor
 */
const PATHS: Record<string, JSX.Element> = {
  power: (
    <>
      <path d="M12 3v8" />
      <path d="M6.3 7.5a8 8 0 1 0 11.4 0" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7l1.5-3h5L16 7" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14.5h9" />
    </>
  ),
  pray: (
    <>
      <path d="M11.5 20V10c0-2.2-.8-4.6-2.4-6.5C7.5 5.4 6.5 7.8 6.5 10v5.5L4 18.5 6 21" />
      <path d="M12.5 20V10c0-2.2.8-4.6 2.4-6.5 1.6 1.9 2.6 4.3 2.6 6.5v5.5l2.5 3L18 21" />
    </>
  ),
  mallet: (
    <>
      <path d="M13.5 3.5l7 7-3.5 3.5-7-7z" />
      <path d="M11.8 10.2L3.5 18.5l2 2 8.3-8.3" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  reset: (
    <>
      <path d="M4 4v5h5" />
      <path d="M5 13.5A7.5 7.5 0 1 0 7 7.2L4 9" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5v-3a4 4 0 0 1 8 0v3" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5v-3a4 4 0 0 1 7.6-1.7" />
    </>
  ),
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronUp: <path d="M6 15l6-6 6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  eye: (
    <>
      <path d="M2.5 12C3.5 10.2 7 6 12 6s8.5 4.2 9.5 6c-1 1.8-4.5 6-9.5 6s-8.5-4.2-9.5-6z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.5.9-1.4 2.2-2.7 3.4M6.6 7.6C4.6 8.9 3.2 10.8 2.5 12c1 1.8 4.5 6 9.5 6 1.5 0 2.9-.4 4.1-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  grip: (
    <>
      <circle cx="9" cy="6" r="1" />
      <circle cx="15" cy="6" r="1" />
      <circle cx="9" cy="12" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="9" cy="18" r="1" />
      <circle cx="15" cy="18" r="1" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5L2.5 20h19z" />
      <path d="M12 10v4.5M12 17.5h.01" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  sound: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  soundOff: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  bolt: <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
  flame: (
    <path d="M12 21c-3.5 0-6-2.4-6-5.6 0-3.6 3-5.4 3.8-9.4 2.7 1.8 4.2 4 4.2 6 .9-.6 1.5-1.6 1.6-2.8 1.6 1.6 2.4 3.6 2.4 5.8 0 3.4-2.6 6-6 6z" />
  ),
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  pin: (
    <>
      <path d="M9 3.5h6l-1 5.5 3 3H7l3-3z" />
      <path d="M12 12v8.5" />
    </>
  ),
  puzzle: (
    <path d="M10 4a2 2 0 0 1 4 0v1.5h4.5V10H17a2 2 0 0 0 0 4h1.5v4.5H14V17a2 2 0 0 0-4 0v1.5H5.5V14H7a2 2 0 0 0 0-4H5.5V5.5H10z" />
  ),
  lotus: (
    <>
      <path d="M12 5.5c1.8 2 2.6 4.2 2.6 6.6S13.6 16.6 12 17.6c-1.6-1-2.6-3.1-2.6-5.5S10.2 7.5 12 5.5z" />
      <path d="M9.6 9.4C7.4 8.9 5.3 9.3 3.5 10.4c.6 3.6 3.5 6.6 8.5 7.4" />
      <path d="M14.4 9.4c2.2-.5 4.3-.1 6.1 1-.6 3.6-3.5 6.6-8.5 7.4" />
      <path d="M6 20.5h12" />
    </>
  ),
  cross: <path d="M12 3v18M6.5 8.5h11" />,
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5" />
    </>
  ),
  kiosk: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <rect x="8" y="5.5" width="8" height="5" rx="1" />
      <path d="M8 14h2M11 14h2M14 14h2M9.5 18h5" />
    </>
  ),
  candle: (
    <>
      <rect x="9" y="10" width="6" height="11" rx="1" />
      <path d="M12 10V8.5" />
      <path d="M12 3c1.4 1.6 2 2.7 2 3.6a2 2 0 0 1-4 0c0-.9.6-2 2-3.6z" />
    </>
  ),
  bell: (
    <>
      <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z" />
      <path d="M10 21.5h4" />
    </>
  ),
  fish: (
    <>
      <ellipse cx="12" cy="12.5" rx="8.5" ry="6.5" />
      <path d="M4 13.5c3 1.5 11 1.5 16-.5" />
      <circle cx="8" cy="10" r=".6" />
    </>
  ),
  jacket: <path d="M8 3.5L12 6l4-2.5 4 2 1.5 11-3 .5-.5-4V21H6v-8l-.5 4-3-.5L4 5.5zM12 6v15" />,
  hand: (
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5V4a1.5 1.5 0 0 1 3 0v7m0-5a1.5 1.5 0 0 1 3 0v8.5c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4L3 15a1.5 1.5 0 0 1 2.5-1.6L8 16" />
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  keyCmd: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M8 12h8" />
    </>
  )
};

export type IconName = keyof typeof PATHS;

interface IconProps {
  name: IconName;
  size?: number;
  stroke?: number;
  class?: string;
  title?: string;
}

export function Icon({ name, size = 18, stroke = 2, class: cls, title }: IconProps) {
  return (
    <svg
      class={`tb-ico ${cls || ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}

export const SECT_ICON: Record<'buddhism' | 'christianity' | 'agi_cult', IconName> = {
  buddhism: 'lotus',
  christianity: 'cross',
  agi_cult: 'chip'
};

export const KNOCK_ICON: Record<'buddhism' | 'christianity' | 'agi_cult', IconName> = {
  buddhism: 'fish',
  christianity: 'bell',
  agi_cult: 'jacket'
};
