import { DEFAULT_SELECTORS } from '../shared/constants.js';

const $ = (selector) => document.querySelector(selector);

export function clickWithSelector(fallbackSelector, customSelector = '') {
  const target = $(customSelector || fallbackSelector);
  if (!target) return false;
  target.click();
  return true;
}

export function likeVideo(customSelectors = {}) {
  return clickWithSelector(DEFAULT_SELECTORS.likeButton, customSelectors.likeButton);
}

export function dislikeVideo(customSelectors = {}) {
  return clickWithSelector(DEFAULT_SELECTORS.dislikeButton, customSelectors.dislikeButton);
}

export async function publishComment(text, customSelectors = {}) {
  const placeholder = $(customSelectors.commentPlaceholder || DEFAULT_SELECTORS.commentPlaceholder);
  if (!placeholder) return { success: false, error: 'Zone commentaire introuvable' };
  placeholder.click();
  await new Promise((r) => setTimeout(r, 500));

  const editor = document.querySelector('ytd-commentbox #contenteditable-root[contenteditable="true"]');
  if (!editor) return { success: false, error: 'Éditeur commentaire introuvable' };

  editor.focus();
  editor.textContent = text;
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  editor.dispatchEvent(new Event('change', { bubbles: true }));

  await new Promise((r) => setTimeout(r, 300));
  const submit = $(customSelectors.commentSubmitButton || DEFAULT_SELECTORS.commentSubmitButton);
  if (!submit) return { success: false, error: 'Bouton submit introuvable' };
  submit.click();
  return { success: true };
}
