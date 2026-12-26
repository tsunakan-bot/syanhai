import { GAME_CONFIG } from "./config.js";

const STORAGE_KEY = "mainClearCount";

export const state = {
  mode: "main", // 'main' | 'free'
  mainClearCount: Number(localStorage.getItem(STORAGE_KEY) || 0),
  streak: 0,
  tiles: [],
  initialTilesSnapshot: [], // リトライ用の初期配置保存データ
  dock: [],
  history: [],
  items: { ...GAME_CONFIG.INITIAL_ITEMS },
  isPlaying: false,
  isMuted: false
};

export function incrementMainClearCount() {
  state.mainClearCount++;
  localStorage.setItem(STORAGE_KEY, state.mainClearCount);
}

export function resetRoundState() {
  state.dock = [];
  state.history = [];
  state.items = { ...GAME_CONFIG.INITIAL_ITEMS };
  state.isPlaying = true;
}

// 初期盤面をディープコピーして保存
export function saveInitialBoard(tiles) {
  state.initialTilesSnapshot = tiles.map((t) => ({ ...t }));
}

// 保存した初期盤面から新しい配列を復元
export function restoreInitialBoard() {
  return state.initialTilesSnapshot.map((t) => ({ ...t, removed: false }));
}
