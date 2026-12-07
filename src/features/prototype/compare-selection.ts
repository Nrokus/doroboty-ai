export const MAX_COMPARED = 3;

/** Application ids from a URL parameter, without duplicates and capped. */
export function parseCompared(value: string | null) {
  return [...new Set((value ?? "").split(",").filter(Boolean))].slice(0, MAX_COMPARED);
}

export function comparePath(ids: string[]) {
  return `/app/kandydaci/porownaj?ids=${ids.join(",")}`;
}
