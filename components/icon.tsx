const glyphs = {
  close: "M6 6l12 12M18 6 6 18",
  phone: "M7.2 3.5 9.5 8l-2 1.9a14.5 14.5 0 0 0 6.6 6.6l1.9-2 4.5 2.3v2.4a1.5 1.5 0 0 1-1.6 1.5C10.5 20.2 3.8 13.5 3.3 5.1a1.5 1.5 0 0 1 1.5-1.6z",
  eye: "M2.5 12S5.8 6 12 6s9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Zm12 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  chevron: "m9 5 7 7-7 7",
  down: "m6 9 6 6 6-6",
  search: "M16 16l4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  locate: "M12 2v4m0 12v4M2 12h4m12 0h4m-3-0a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
  lamp: "M9 22h6m-3 0V5a2 2 0 0 1 2-2h2.5m-1.2 0v4h4l-1.2-4ZM17.3 10v2m-3-2-.8 1.5m6.8-1.5.8 1.5",
  flag: "M10.6 4.5a1.6 1.6 0 0 1 2.8 0l8 13.5a1.5 1.5 0 0 1-1.3 2.2H3.9A1.5 1.5 0 0 1 2.6 18Z M12 9v4.5m0 3.2v.1",
  road: "M3 6h18M3 18h18M4 12h2m3 0h2m3 0h2m3 0h2",
  home: "m3 10 9-7 9 7m-16-1v11h14V9m-9 11v-6h4v6",
  graduation: "m2 8 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6m3-1v7",
  building: "M3 20h18M5 20V8l7-4 7 4v12m-9 0v-5h4v5M9 10h.1m5 0h.1",
  medical: "M12 5v14M5 12h14",
  book: "M3 5.5c4-1.5 6-.4 9 1.6 3-2 5-3.1 9-1.6v13c-4-1.5-6-.4-9 1.6-3-2-5-3.1-9-1.6Zm9 2v12",
  check: "m5 12 4 4L19 6",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  moon: "M20 15.5A8.7 8.7 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  plus: "M5 12h14m-7-7v14",
  minus: "M5 12h14",
  sliders: "M4 7h7m4 0h5M4 17h3m4 0h9m-9-13v6m-4 4v6",
  route: "M7 17h8a4 4 0 0 0 0-8h-1m-4 0H8m-3 0h1m-2 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Zm9-8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Z",
} as const;

export type IconName = keyof typeof glyphs;

export function Icon({ name, size = 18, x, y }: { name: IconName; size?: number; x?: number; y?: number }) {
  return (
    <svg width={size} height={size} x={x} y={y} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={glyphs[name]} />
    </svg>
  );
}
