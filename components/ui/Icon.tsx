import type { SVGProps } from "react";

/**
 * The site's own small icon set: 24 px grid, 1.75 px strokes, square joins to
 * sit with Archivo. Icons are decoration unless given a title.
 */
const PATHS = {
  "arrow-right": <path d="M4 12h15M13 6l6 6-6 6" />,
  "arrow-up-right": <path d="M7 17 17 7M8.5 7H17v8.5" />,
  "arrow-down": <path d="M12 4v15M6 13l6 6 6-6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M3.5 7.5h17M3.5 12h17M3.5 16.5h17" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  phone: (
    <path d="M6.6 3.5h2.6l1.5 4-2 1.4a11 11 0 0 0 6.4 6.4l1.4-2 4 1.5v2.6a2.1 2.1 0 0 1-2.3 2.1A17.3 17.3 0 0 1 4.5 5.8 2.1 2.1 0 0 1 6.6 3.5Z" />
  ),
  mail: (
    <>
      <path d="M3.5 5.5h17v13h-17z" />
      <path d="m4 6 8 7 8-7" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.9-6.5-11a6.5 6.5 0 0 1 13 0c0 5.100-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4 2.8 19.5h18.4L12 4Z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.500M12 7.800v.1" />
    </>
  ),
  lock: (
    <>
      <path d="M5.5 10.500h13v9.5h-13z" />
      <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
    </>
  ),
  unlock: (
    <>
      <path d="M5.5 10.500h13v9.5h-13z" />
      <path d="M8.500 10.500V8a3.500 3.500 0 0 1 6.700-1.400" />
    </>
  ),
  play: <path d="M8 5.500v13l10.500-6.500L8 5.500Z" />,
  pause: <path d="M8 5.500v13M16 5.500v13" />,
  chat: <path d="M4 5.500h16v10.500h-8.500L7 20v-4H4V5.500Z" />,
  send: <path d="M4 12 20 4.500l-5 15.500-3.200-6.300L4 12Z" />,
  external: <path d="M10 5.500H5.500v13h13V14M13.500 4.500h6v6M19.500 4.500 11 13" />,
  locate: (
    <>
      <circle cx="12" cy="12" r="6.500" />
      <circle cx="12" cy="12" r="1.600" />
      <path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3" />
    </>
  ),
  download: <path d="M12 4v11M7 10.500l5 5 5-5M4.500 19.500h15" />,
  file: (
    <>
      <path d="M6.500 3.500h7.500l4 4v13h-11.500z" />
      <path d="M13.500 3.500v4.500h4.500" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.800" />
      <path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M5.300 18.700 7 17M17 7l1.700-1.700" />
    </>
  ),
  moon: <path d="M19.500 14.300A8 8 0 0 1 9.700 4.500a8 8 0 1 0 9.800 9.800Z" />,
  route: (
    <>
      <circle cx="6" cy="18" r="2.200" />
      <circle cx="18" cy="6" r="2.200" />
      <path d="M8.200 18H14a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h5.800" />
    </>
  ),
  flag: <path d="M6 21V4.500h11.500L15 8.500l2.500 4H6" />,
  bell: <path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15l1.500-2ZM10 21h4" />,
  shield: (
    <>
      <path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.400 7 9 4.100-1.600 7-4.700 7-9V6l-7-2.500Z" />
      <path d="m9 12 2.200 2.200 4-4.200" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.500" r="3.500" />
      <path d="M10.600 13 19 4.500M15.500 8l2.500 2.500M13 10.500l2 2" />
    </>
  ),
  drop: <path d="M12 3.500s-6 6.600-6 11a6 6 0 0 0 12 0c0-4.400-6-11-6-11Z" />,
  thermo: (
    <>
      <path d="M10 14.200V5.500a2 2 0 0 1 4 0v8.700a4 4 0 1 1-4 0Z" />
      <path d="M12 9v7.500" />
    </>
  ),
  camera: (
    <>
      <path d="M3.500 7.500h12v9h-12z" />
      <path d="m15.500 10.500 5-2.500v8l-5-2.500" />
    </>
  ),
  linkedin: (
    <>
      <path d="M4.500 9.500v10M4.500 5.500v.1" />
      <path d="M9.500 19.500v-10M9.500 14a4 4 0 0 1 8 0v5.500" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.500" />
      <circle cx="12" cy="12" r="3.600" />
      <path d="M16.800 7.200v.1" />
    </>
  ),
  facebook: <path d="M14.500 20.500v-8h3l.5-3.500h-3.500V7a1.800 1.800 0 0 1 2-2h1.500V2h-2.500a4.300 4.300 0 0 0-4.500 4.500V9H8v3.500h3v8" />,
} as const;

export type IconName = keyof typeof PATHS;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  /** Give a title only when the icon carries meaning that no text repeats. */
  title?: string;
}

export default function Icon({ name, size = 20, title, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
