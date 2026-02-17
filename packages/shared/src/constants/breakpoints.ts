export const BREAKPOINTS = {
  desktop: { label: "Desktop", minWidth: 1025 },
  tablet: { label: "Tablet", minWidth: 768, maxWidth: 1024 },
  mobile: { label: "Mobile", maxWidth: 767 },
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;
