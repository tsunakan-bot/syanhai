import { GAME_CONFIG } from "./config.js";

const STORAGE_KEY = "mainClearCount";

export const state = {
  mode: "main", // 'main' | 'free'
  mainClearCount: Number(localStorage.getItem(STORAGE_KEY) || 0),
  streak: 0,
  tiles: [],
  dock: [],
  history: [], // 1手戻す用のタイルID履歴
  items: { ...GAME_CONFIG.INITIAL_ITEMS },
  timeLeft: 90,
  timerId: null,
  isPlaying: false,
  isMuted: false
};

export function incrementMainClearCount() {
  state.mainClearCount++;
  localStorage.setItem(STORAGE_KEY, state.mainClearCount);
}

export function resetRoundState(initialTime) {
  state.dock = [];
  state.history = [];
  state.items = { ...GAME_CONFIG.INITIAL_ITEMS };
  state.timeLeft = initialTime;
  state.isPlaying = true;
}

