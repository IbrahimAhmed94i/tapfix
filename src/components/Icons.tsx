type P = { className?: string };
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const Icon = {
  phone: ({ className }: P) => (<svg {...base} className={className}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg>),
  car: ({ className }: P) => (<svg {...base} className={className}><path d="M4 15v-3l2-5h12l2 5v3" /><path d="M3 15h18v3H3z" /><circle cx="7.5" cy="18" r="1.6" /><circle cx="16.5" cy="18" r="1.6" /></svg>),
  scan: ({ className }: P) => (<svg {...base} className={className}><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" /><path d="M4 12h16" /></svg>),
  camera: ({ className }: P) => (<svg {...base} className={className}><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.2" /></svg>),
  back: ({ className }: P) => (<svg {...base} className={className}><path d="M9 6l6 6-6 6" /></svg>),
  check: ({ className }: P) => (<svg {...base} width={14} height={14} strokeWidth={2.6} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>),
  chevron: ({ className }: P) => (<svg {...base} width={16} height={16} className={className}><path d="M6 9l6 6 6-6" /></svg>),
  tool: ({ className }: P) => (<svg {...base} className={className}><path d="M14.5 6.5a4 4 0 005 5L10 21l-4-4 8.5-10.5z" /></svg>),
};
export const domainIcon = (id: string) => (id === "phone" ? Icon.phone : id === "car" ? Icon.car : Icon.tool);
