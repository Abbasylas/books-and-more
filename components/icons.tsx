const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, "aria-hidden": true } as const;

export const Glass = () => (
  <svg {...base}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.4 15.4 5.1 5.1" />
  </svg>
);
export const Close = () => (
  <svg {...base}>
    <path d="m5 5 14 14M19 5 5 19" />
  </svg>
);
export const Arrow = ({ back }: { back?: boolean }) => (
  <svg {...base} className={back ? "ltr:-scale-x-100" : "rtl:-scale-x-100"}>
    <path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" />
  </svg>
);
export const Menu = () => (
  <svg {...base} strokeWidth={2.6}>
    <path d="M3 7h18M3 12.500h18M3 18h18" />
  </svg>
);
/** The visitor's list: a small stack of books. */
export const Bag = () => (
  <svg {...base}>
    <path d="M5 4h13.500v5H5zM3.500 9.500H17v5H3.500zM5 15h14.500v5H5z" />
  </svg>
);
export const Pin = () => (
  <svg {...base}>
    <path d="M12 21.500c4.500-4.800 7-8.500 7-12a7 7 0 1 0-14 0c0 3.500 2.500 7.200 7 12zM12 7v5M9.500 9.500h5" />
  </svg>
);
export const Tick = () => (
  <svg {...base} strokeWidth={3}>
    <path d="m4.500 12.500 5 5L19.500 7" />
  </svg>
);
export const ShelfIcon = () => (
  <svg {...base}>
    <path d="M5 4h5v11H5zM14 4h5v11h-5zM2.500 19.500h19" />
  </svg>
);
export const ListIcon = () => (
  <svg {...base}>
    <path d="M4 4.500h5v6H4zM4 14h5v6H4zM13 6h7.500M13 9.500h5M13 15.500h7.500M13 19h5" />
  </svg>
);
export const WhatsApp = () => (
  <svg {...base} strokeWidth={1.8}>
    <path d="M3.800 20.200 5 15.900a8.400 8.400 0 1 1 3.200 3.100z" />
    <path d="M9 8.300c-.9 1.100-.2 3 1.300 4.600s3.400 2.500 4.600 1.700l.6-1-2-1.200-.9.700c-.9-.4-1.700-1.200-2.100-2.100l.7-.9-1.100-2z" />
  </svg>
);
export const Instagram = () => (
  <svg {...base} strokeWidth={1.8}>
    <rect x="3.800" y="3.800" width="16.400" height="16.400" rx="4.600" />
    <circle cx="12" cy="12" r="3.900" />
    <circle cx="16.700" cy="7.300" r=".9" fill="currentColor" stroke="none" />
  </svg>
);
