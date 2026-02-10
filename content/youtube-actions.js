import { DEFAULT_SELECTORS } from '../shared/constants.js';

const clickIfPossible = (selector) => {
  const el = document.querySelector(selector);
  if (!el) return false;
  el.click();
  return true;
};

export function likeVideo(selectors = {}) {
  return clickIfPossible(selectors.likeButton || DEFAULT_SELECTORS.likeButton);
}

export function dislikeVideo(selectors = {}) {
  return clickIfPossible(selectors.dislikeButton || DEFAULT_SELECTORS.dislikeButton);
}

export async function publishComment(text, selectors = {}) {
  const placeholder = document.querySelector(selectors.commentPlaceholder || DEFAULT_SELECTORS.commentPlaceholder);
  if (!placeholder) return { success: false, error: 'placeholder-not-found' };
  placeholder.click();
  await new Promise((r) => setTimeout(r, 500));
  const editor = document.querySelector('[contenteditable="true"]#contenteditable-root, #contenteditable-root[contenteditable="true"]');
  if (!editor) return { success: false, error: 'editor-not-found' };
  editor.focus();
  editor.textContent = text;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  const submit = document.querySelector(selectors.commentSubmitButton || DEFAULT_SELECTORS.commentSubmitButton);
  if (!submit) return { success: false, error: 'submit-not-found' };
  submit.click();
  return { success: true };
}

export function runDiagnostic(selectors = {}) {
  const items = [
    ['Like', selectors.likeButton || DEFAULT_SELECTORS.likeButton],
    ['Dislike', selectors.dislikeButton || DEFAULT_SELECTORS.dislikeButton],
    ['Channel', selectors.channelName || DEFAULT_SELECTORS.channelName],
    ['Comment', selectors.commentPlaceholder || DEFAULT_SELECTORS.commentPlaceholder],
    ['Submit', selectors.commentSubmitButton || DEFAULT_SELECTORS.commentSubmitButton]
  ];
  const results = items.map(([name, selector]) => {
    const el = document.querySelector(selector);
    return {
      name,
      found: Boolean(el),
      visible: Boolean(el && el.offsetParent !== null),
      interactive: Boolean(el && !el.disabled && el.getAttribute('aria-hidden') !== 'true')
    };
  });
  return {
    results,
    allCriticalOk: results.filter((r) => ['Like', 'Channel'].includes(r.name)).every((r) => r.found),
    allOk: results.every((r) => r.found)
  };
}
