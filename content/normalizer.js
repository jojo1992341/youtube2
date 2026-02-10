export const normalizeChannelName = (value = '') => value
  .replace(/[\u200B\u200C\u200D\uFEFF\u00A0]/g, ' ')
  .trim()
  .normalize('NFC')
  .toLowerCase()
  .replace(/\s+/g, ' ');
