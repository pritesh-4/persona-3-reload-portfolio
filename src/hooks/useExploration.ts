import { useSyncExternalStore } from 'react';
import { ALL_MENU_DESTINATIONS } from '../data/menuConfig';

/**
 * Visitor "compendium": which sections this browser has opened.
 * Tracks the visitor's own exploration only; it says nothing about the owner.
 */

const STORAGE_KEY = 'p3r_compendium_v1';
const ROUTES = new Set(ALL_MENU_DESTINATIONS.map((d) => d.route));
export const COMPENDIUM_TOTAL = ROUTES.size;

function read(): readonly string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((r): r is string => typeof r === 'string' && ROUTES.has(r)) : [];
  } catch {
    return [];
  }
}

let visited: readonly string[] = typeof window === 'undefined' ? [] : read();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Records a visit. Returns the new count on a first visit, otherwise 0. */
export function registerVisit(route: string): number {
  if (!ROUTES.has(route) || visited.includes(route)) return 0;
  visited = [...visited, route];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visited));
  } catch {
    // Storage blocked: progress still counts for this tab.
  }
  listeners.forEach((l) => l());
  return visited.length;
}

export function useExploration() {
  const list = useSyncExternalStore(subscribe, () => visited, () => visited);
  return { visited: list, count: list.length, total: COMPENDIUM_TOTAL };
}
