/**
 * The database stores no colour or icon for a department, so the UI derives
 * one from the id. Purely cosmetic.
 */
const TONES = ['t-jade', 't-coral', 't-sky'] as const;

const ICONS = [
  'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14',
  'M5 19V10M12 19V5M19 19v-6M3 21h18',
  'M12 3v6M12 15v6M3 12h6M15 12h6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3',
  'M4 6h16v11H9l-5 4zM9 11h6',
  'M12 4v16M6 20h12M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8zM19 8l-2.5 6a3 3 0 0 0 5 0L19 8z',
];

export function departmentStyle(id: number) {
  const i = Math.abs(id);
  return { tone: TONES[i % TONES.length], icon: ICONS[i % ICONS.length] };
}
