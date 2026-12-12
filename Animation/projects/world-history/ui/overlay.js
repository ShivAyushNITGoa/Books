/**
 * CARRINGTON-STYLE BROADCAST DOCUMENTARY OVERLAY (ui/overlay.js)
 * Renders animated era timestamps and subtle chapter cards across all 20 scenes.
 */
export const SCENE_ERAS = [
  '13.8 — 4.5 BILLION YEARS AGO',
  '3.8 BILLION — 66 MILLION YEARS AGO',
  '300,000 — 15,000 BCE',
  '10,000 — 3,500 BCE',
  '3,200 — 1,200 BCE',
  '800 — 330 BCE · THE AXIAL AGE',
  '322 BCE — 476 CE · CLASSICAL EMPIRES',
  '632 — 1279 CE · AFRO-EURASIAN GOLDEN AGES',
  '1206 — 1368 CE · PAX MONGOLICA',
  '1492 CE · THE COLUMBIAN EXCHANGE',
  '1500 — 1750 CE · GUNPOWDER EMPIRES',
  '1543 — 1800 CE · SCIENTIFIC REVOLUTION',
  '1760 — 1900 CE · INDUSTRIAL AGE',
  '1914 — 1945 CE · WORLD WARS & ATOMIC AGE',
  '1947 — 1969 CE · DECOLONIZATION & APOLLO 11',
  '1989 — 2015 CE · GLOBALIZATION & THE WEB',
  '2020 — 2026 CE · CLEAN ENERGY TRANSITION',
  '2024 — 2026 CE · FRONTIER AI & ARTEMIS',
  'DECEMBER 2026 · MOSAIC OF CIVILIZATIONS',
  'DECEMBER 2026 · THE NEXT CHAPTER'
];

export function updateEraStamp(el, sceneIdx) {
  if (!el) return;
  const label = SCENE_ERAS[sceneIdx] || '';
  if (el.textContent !== label) el.textContent = label;
}
