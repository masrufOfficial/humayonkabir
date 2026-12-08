/**
 * Strips potentially unsafe HTML/script tags and control characters from plain-text inputs.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function sanitizeOptionalText(input: string | null | undefined): string | null {
  if (input === null || input === undefined) return null;
  const cleaned = sanitizeText(input);
  return cleaned.length > 0 ? cleaned : null;
}

export function isValidHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidPhone(value: string): boolean {
  if (!value) return true;
  return /^\+?[0-9\-\s()]{7,20}$/.test(value.trim());
}

/**
 * Escapes values for CSV output and neutralizes spreadsheet formula injection.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
