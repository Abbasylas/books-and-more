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
export const CoversIcon = () => (
  <svg {...base}>
    <path d="M4 3.500h7v10H4zM14 3.500h6v10h-6zM4 17v3.500M11 17v3.500M4 17h7M14 20.500V17h6v3.500" />
  </svg>
);
export const ShelfIcon = () => (
  <svg {...base}>
    <path d="M4 4v13M8 6.500V17M12 4v13M15.500 6.200 19.500 17M2.500 20.500h19" />
  </svg>
);
export const ListIcon = () => (
  <svg {...base}>
    <path d="M4 6h16M4 12h16M4 18h16" />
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
