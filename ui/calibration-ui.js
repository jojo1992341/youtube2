import { getSelectorPath } from './selector-picker.js';

const STEPS = [
  ['likeButton', 'Cliquez sur le bouton LIKE'],
  ['dislikeButton', 'Cliquez sur le bouton DISLIKE'],
  ['channelName', 'Cliquez sur le NOM de la chaîne'],
  ['commentPlaceholder', 'Cliquez sur la zone commentaire'],
  ['commentSubmitButton', 'Cliquez sur le bouton Poster']
];

export async function runCalibration(overlay) {
  const selectors = {};
  for (const [key, instruction] of STEPS) {
    overlay.toasts.show(`🔧 Calibration: ${instruction}`, 'info', 2000);
    selectors[key] = await pickElement();
  }
  return selectors;
}

function pickElement() {
  return new Promise((resolve) => {
    const onClick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      document.removeEventListener('click', onClick, true);
      resolve(getSelectorPath(event.target));
    };
    document.addEventListener('click', onClick, true);
  });
}
