export const gameState = {
  unlocked: JSON.parse(localStorage.getItem('eya-unlocked') || '["bigben"]'),
  currentLandmark: null,
  difficulty: 'easy',

  save() {
    localStorage.setItem('eya-unlocked', JSON.stringify(this.unlocked));
  },

  unlock(id) {
    if (!this.unlocked.includes(id)) this.unlocked.push(id);
    this.save();
  },

  reset() {
    this.unlocked = ['bigben'];
    this.save();
  },
};

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
