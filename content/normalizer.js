const INVISIBLE_CHARS = /[\u200B-\u200D\uFEFF\u00A0]/g;

export function normalizeChannelName(input = '') {
  return String(input)
    .replace(INVISIBLE_CHARS, ' ')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}
