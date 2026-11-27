export function EnvelopeMark({ className = "" }) {
  return (
    <svg
      viewBox="0 0 340 232"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="envBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFCF7" />
          <stop offset="100%" stopColor="#F4DFE1" />
        </linearGradient>
        <linearGradient id="envFlap" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#6B1730" />
          <stop offset="100%" stopColor="#3B0A18" />
        </linearGradient>
        <linearGradient id="envShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B0A18" stopOpacity="0" />
          <stop offset="100%" stopColor="#3B0A18" stopOpacity="0.14" />
        </linearGradient>
      </defs>

      <ellipse cx="170" cy="212" rx="118" ry="12" fill="#3B0A18" opacity="0.08" />

      <rect
        x="22"
        y="46"
        width="296"
        height="164"
        rx="16"
        fill="url(#envBody)"
        stroke="#DCC0C4"
        strokeWidth="1.4"
      />
      <rect x="22" y="46" width="296" height="164" rx="16" fill="url(#envShade)" />

      <path d="M22 60 L170 158 L318 60" stroke="#D9B7BC" strokeWidth="1.2" fill="none" />

      <path
        d="M26 60 L170 8 L314 60 L170 160 Z"
        fill="url(#envFlap)"
        stroke="#4A0F21"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M60 44 L170 118 L280 44" stroke="#F6DDE0" strokeOpacity="0.22" strokeWidth="1" fill="none" />

      <circle cx="170" cy="132" r="26" fill="#F3D6D9" stroke="#8E2440" strokeWidth="1.2" />
      <path
        d="M170 145c-8-6-15-10.5-15-17.2 0-4.6 3.6-7.6 7.6-7.6 3 0 5.8 1.7 7.4 4.4 1.6-2.7 4.4-4.4 7.4-4.4 4 0 7.6 3 7.6 7.6 0 6.7-7 11.2-15 17.2Z"
        fill="#8E2440"
      />

      <path d="M46 190h58" stroke="#D9B7BC" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M46 200h34" stroke="#D9B7BC" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}