const INVISIBLE_CHARS_RE = /[\u200B-\u200D\uFEFF\u00A0]/g;

export function normalizeChannelName(value = '') {
  return value
    .replace(INVISIBLE_CHARS_RE, ' ')
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ');
}
