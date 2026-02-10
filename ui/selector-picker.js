export function getSelectorPath(element) {
  if (!element) return '';
  if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
    return `#${CSS.escape(element.id)}`;
  }
  const parts = [];
  let current = element;
  while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.body) {
    let segment = current.tagName.toLowerCase();
    if (current.classList.length) {
      const stable = [...current.classList].slice(0, 2).join('.');
      if (stable) segment += `.${stable}`;
    }
    const parent = current.parentElement;
    if (parent) {
      const siblings = [...parent.children].filter((x) => x.tagName === current.tagName);
      if (siblings.length > 1) segment += `:nth-child(${[...parent.children].indexOf(current) + 1})`;
    }
    parts.unshift(segment);
    const test = parts.join(' > ');
    if (document.querySelectorAll(test).length === 1) return test;
    current = parent;
  }
  return parts.join(' > ');
}
