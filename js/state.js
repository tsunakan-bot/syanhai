const STORAGE_KEY = "mainClearCount";

export const state = {
  mode: "main", // 'main' | 'free'
  mainClearCount: Number(localStorage.getItem(STORAGE_KEY) || 0),
  streak: 0,
  tiles: [],
  dock: [],
  timeLeft: 90,
  timerId: null,
  isPlaying: false
};

export function incrementMainClearCount() {
  state.mainClearCount++;
  localStorage.setItem(STORAGE_KEY, state.mainClearCount);
}

export function resetRoundState(initialTime) {
  state.dock = [];
  state.timeLeft = initialTime;
  state.isPlaying = true;
}
