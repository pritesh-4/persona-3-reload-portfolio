/**
 * The next section this visitor has not opened, walking forward from the
 * current one and wrapping. Null once everything else has been seen.
 */
export function nextUnvisited(
  routes: readonly string[],
  visited: readonly string[],
  current: string
): string | null {
  const start = routes.indexOf(current) + 1;
  const ordered = [...routes.slice(start), ...routes.slice(0, start)];
  return ordered.find((r) => r !== current && !visited.includes(r)) ?? null;
}
