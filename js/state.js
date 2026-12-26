import { GAME_CONFIG } from "./config.js";

const STORAGE_KEY = "mainClearCount";

export const state = {
  mode: "main",
  mainClearCount: Number(localStorage.getItem(STORAGE_KEY) || 0),
  streak: 0,
  tiles: new Array(),
  initialTilesSnapshot: new Array(),
  dock: new Array(),
  history: new Array(),
  items: { ...GAME_CONFIG.INITIAL_ITEMS },
  isPlaying: false,
  isMuted: false
};

export function incrementMainClearCount() {
  state.mainClearCount++;
  localStorage.setItem(STORAGE_KEY, state.mainClearCount);
}

export function resetRoundState() {
  state.dock = new Array();
  state.history = new Array();
  state.items = { ...GAME_CONFIG.INITIAL_ITEMS };
  state.isPlaying = true;
}

export function saveInitialBoard(tiles) {
  state.initialTilesSnapshot = tiles.map((t) => ({ ...t }));
}

export function restoreInitialBoard() {
  return state.initialTilesSnapshot.map((t) => ({ ...t, removed: false }));
}
