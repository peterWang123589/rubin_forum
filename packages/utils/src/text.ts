export function truncate(text: string, maxLength: number, suffix = "...") {
  if (maxLength <= 0) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + suffix;
}

export function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function excerpt(text: string, length = 120) {
  return truncate(text.replace(/\s+/g, " ").trim(), length);
}
