/**
 * Moon phase and Dark Hour helpers for the calendar HUD.
 * Phase uses the mean synodic month from a known new moon; accurate to
 * within about a day, which is all a HUD icon needs.
 */

const SYNODIC_DAYS = 29.530588853;
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14); // 2000-01-06 18:14 UTC
const DAY_MS = 86_400_000;

export const MOON_PHASE_NAMES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
] as const;

export type MoonPhaseName = (typeof MOON_PHASE_NAMES)[number];

export interface MoonPhase {
  /** 0 = new, 0.5 = full, wraps at 1. */
  fraction: number;
  /** Lit share of the disc, 0..1. */
  illumination: number;
  name: MoonPhaseName;
}

export function moonPhase(date: Date): MoonPhase {
  const days = (date.getTime() - KNOWN_NEW_MOON_MS) / DAY_MS;
  const fraction = (((days / SYNODIC_DAYS) % 1) + 1) % 1;
  const illumination = (1 - Math.cos(fraction * 2 * Math.PI)) / 2;
  const name = MOON_PHASE_NAMES[Math.round(fraction * 8) % 8];
  return { fraction, illumination, name };
}

/** The Dark Hour: local midnight hour (23:00 to 00:59) */
export function isDarkHour(date: Date): boolean {
  const h = date.getHours();
  return h === 23 || h === 0;
}
