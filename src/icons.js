const paths = {
  activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  archive:'<path d="M3 4h18v4H3z"/><path d="M5 8v12h14V8M10 12h4"/>',
  arrow:'<path d="M7 17 17 7M7 7h10v10"/>',
  chart:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/>',
  cloud:'<path d="M20 16a5 5 0 0 0-1.5-9.4A7 7 0 0 0 5.2 8.5 4.5 4.5 0 0 0 6 17h13"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  lightning:'<path d="m13 2-3 9h7l-6 11 2-9H6z"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon:'<path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/>',
  radar:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l7 4M12 12l-5 5"/>',
  satellite:'<path d="m5 5 4-2 12 12-2 4z"/><path d="m3 9 6-6M15 21l6-6M5 14l-2 7 7-2"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1z"/>',
  shield:'<path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>',
  spark:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  storm:'<path d="M20 16a5 5 0 0 0-1.5-9.4A7 7 0 0 0 5.2 8.5 4.5 4.5 0 0 0 6 17h7"/><path d="m13 13-3 5h4l-1 4 5-7h-4l1-2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  wind:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h7a3 3 0 1 1-3 3"/>'
};
export function icon(name, size = 20) {
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name] || paths.activity)+'</svg>';
}
