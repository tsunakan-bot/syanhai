import { GAME_CONFIG } from "./config.js";

const STORAGE_KEY = "mainClearCount";
const BOARD_STORAGE_KEY = "savedBoardSnapshot";

export const state = {
  mode: "main",
  mainClearCount: Number(localStorage.getItem(STORAGE_KEY) || 0),
  streak: 0,
  tiles: new Array(),
  initialTilesSnapshot: JSON.parse(localStorage.getItem(BOARD_STORAGE_KEY) || "null"),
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

// モード・難易度・ステージ番号とセットで初期配置を保存
export function saveInitialBoard(metaKey, tiles) {
  const snapshot = {
    metaKey,
    tiles: tiles.map((t) => ({ ...t }))
  };
  state.initialTilesSnapshot = snapshot;
  localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(snapshot));
}

// 同じ条件の保存データがあれば復元する
export function restoreInitialBoard(metaKey) {
  if (!state.initialTilesSnapshot || state.initialTilesSnapshot.metaKey !== metaKey) {
    return null;
  }
  return state.initialTilesSnapshot.tiles.map((t) => ({ ...t, removed: false }));
}

// ステージクリア時に保存データを消去して次のステージで新規生成させる
export function clearSavedBoard() {
  state.initialTilesSnapshot = null;
  localStorage.removeItem(BOARD_STORAGE_KEY);
}
