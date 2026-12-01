// Line icons, 24 by 24, drawn with the current text color.
const paths: Record<string, string> = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  signed: '<path d="m12 3 8 3v6c0 4-3.7 7.5-8 9-4.3-1.5-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  pieces: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 14v6M14 17h6"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.200 1.900 7 5.500"/>',
  hive: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m12 8.5 3 1.750v3.500L12 15.500l-3-1.750v-3.500z"/>',
  ardent: '<path d="m5 20 7-16 7 16M8 14h8M3 20h5M16 20h5"/>',
  ardentstudio: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7.5 8.500h4M7.500 11.500h8"/>',
  lucent: '<circle cx="12" cy="12" r="3.500"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>',
  magnus: '<rect x="3" y="4" width="18" height="6.500" rx="1.500"/><rect x="3" y="13.500" width="18" height="6.500" rx="1.500"/><path d="M7 7.250h.010M7 16.750h.010M11 7.250h6M11 16.750h6"/>',
  cindertrace: '<path d="m12 3 8 3v6c0 4-3.700 7.500-8 9-4.300-1.500-8-5-8-9V6z"/><path d="M8 12h3l2-4 1 8 2-4h2"/>',
  chattermost: '<path d="M4 5h16v11H10l-6 4.500z"/><path d="M8.500 10.500h.010M12 10.500h.010M15.500 10.500h.010"/>',
  hivexui: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M3 9h6"/>',
  oathweave: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3.500M20.500 12v2.500"/>',
  emberpath: '<circle cx="6" cy="19" r="2.500"/><circle cx="18" cy="5" r="2.500"/><path d="M8.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/>',
  hivemem: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.700 3.600 3 8 3s8-1.300 8-3V5M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
  hiveskills: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>',
  embermend: '<path d="M14.500 5.500a4.500 4.500 0 0 0-5.900 5.900L3.500 16.500l4 4 5.100-5.100a4.500 4.500 0 0 0 5.900-5.900l-3 3-3-3z"/>',
  emberfold: '<path d="M12 3c.600 3.800 6 6.100 6 11.200A6 6 0 0 1 6 14.200c0-2.900 1.900-4.100 2.900-6.700 1.100.800 2 1.900 2.400 3.400.700-2.200.900-5.100.700-7.900z"/><path d="M12 21a2.800 2.800 0 0 1-2.800-2.800c0-1.600 1.700-2.400 2.800-4 1.100 1.600 2.800 2.400 2.800 4A2.800 2.800 0 0 1 12 21z"/>',
};

/** The inner paths of an icon, for drawing inside another SVG. */
export const iconPaths = (name: string): string => paths[name] ?? paths.hive ?? "";

export const icon = (name: string): string =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths(name)}</svg>`;
