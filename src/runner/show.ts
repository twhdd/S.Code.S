/**
 * A logged value as text, for JavaScript lessons and the web preview. The preview pastes this
 * function's source into the learner's page, so it must not use anything outside itself.
 */
export function show(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value === undefined || typeof value === "number") return String(value);
  try {
    // JSON writes these as null or {}, which is not what the learner made. The mark takes their quotes off.
    const text = JSON.stringify(value, (_, item) => {
      if (item instanceof Set || item instanceof Map) return [...item];
      return item === undefined || (typeof item === "number" && !Number.isFinite(item)) ? `\uE000${item}` : item;
    });
    return text?.replace(/"\uE000([^"]*)"/g, "$1") ?? String(value);
  } catch {
    return String(value);
  }
}
