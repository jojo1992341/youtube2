import { DEFAULT_SELECTORS } from '../shared/constants.js';

function clickSelector(selector) {
  const el = document.querySelector(selector);
  if (!el) return false;
  el.click();
  return true;
}

export function likeVideo(customSelectors = {}) {
  return clickSelector(customSelectors.likeButton || DEFAULT_SELECTORS.likeButton);
}

export function dislikeVideo(customSelectors = {}) {
  return clickSelector(customSelectors.dislikeButton || DEFAULT_SELECTORS.dislikeButton);
}

export async function publishComment(text, customSelectors = {}) {
  const placeholder = document.querySelector(customSelectors.commentPlaceholder || DEFAULT_SELECTORS.commentPlaceholder);
  if (!placeholder) throw new Error('Zone commentaire introuvable');
  placeholder.click();
  await new Promise((r) => setTimeout(r, 500));

  const editor = document.querySelector('ytd-comments #contenteditable-root[contenteditable="true"]');
  if (!editor) throw new Error('Éditeur commentaire introuvable');

  editor.focus();
  editor.textContent = text;
  editor.dispatchEvent(new Event('input', { bubbles: true }));

  await new Promise((r) => setTimeout(r, 500));
  const submit = document.querySelector(customSelectors.commentSubmitButton || DEFAULT_SELECTORS.commentSubmitButton);
  if (!submit) throw new Error('Bouton submit introuvable');
  submit.click();
  return true;
}
