const STEPS = [
  ['likeButton', 'Étape 1/5: Cliquez sur le bouton LIKE'],
  ['dislikeButton', 'Étape 2/5: Cliquez sur le bouton DISLIKE'],
  ['channelName', 'Étape 3/5: Cliquez sur le NOM DE LA CHAÎNE'],
  ['commentPlaceholder', 'Étape 4/5: Cliquez sur la ZONE DE COMMENTAIRE'],
  ['commentSubmitButton', 'Étape 5/5: Cliquez sur le bouton POSTER']
];

export class CalibrationUI {
  constructor(picker, toast) {
    this.picker = picker;
    this.toast = toast;
  }

  async start() {
    const selectors = {};
    for (const [key, instruction] of STEPS) {
      this.toast.show(`🔧 ${instruction}`, 'info', 3000);
      const picked = await this.picker.startPicking(instruction);
      selectors[key] = picked.selector;
      this.toast.show(`✓ ${key} capturé`, 'success', 1000);
    }
    return selectors;
  }
}
