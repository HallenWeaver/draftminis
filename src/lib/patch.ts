/** Apply partial update; omitted or undefined patch fields keep existing values. */
export function mergePatch<T extends Record<string, unknown>>(
  existing: T,
  patch: Partial<T>,
): T {
  const result = { ...existing };
  for (const key of Object.keys(patch) as (keyof T)[]) {
    if (patch[key] !== undefined) {
      result[key] = patch[key] as T[keyof T];
    }
  }
  return result;
}
