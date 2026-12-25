import { state } from "./state.js";
import { sound } from "./sound.js";

// 1手戻す：直前に待機ゾーンへ送った未消去タイルを元の座標に戻す
export function useUndoItem() {
  if (!state.isPlaying || state.items.undo <= 0 || state.history.length === 0) {
    return false;
  }

  const lastTileId = state.history.pop();
  const dockIndex = state.dock.findIndex((t) => t.id === lastTileId);
  if (dockIndex === -1) return false;

  const [tile] = state.dock.splice(dockIndex, 1);
  tile.removed = false;

  state.items.undo--;
  sound.item();
  return true;
}

// 3枚退避：待機ゾーンの先頭から最大3枚を盤面の上部スペースに逃がす
export function useEscapeItem() {
  if (!state.isPlaying || state.items.escape <= 0 || state.dock.length === 0) {
    return false;
  }

  const count = Math.min(3, state.dock.length);
  const escapedTiles = state.dock.splice(0, count);

  // 履歴からも除外
  const escapedIds = new Set(escapedTiles.map((t) => t.id));
  state.history = state.history.filter((id) => !escapedIds.has(id));

  // 一番上のレイヤー（z: 99）かつ盤面下部付近に並べて配置
  escapedTiles.forEach((tile, idx) => {
    tile.removed = false;
    tile.z = 99;
    tile.x = 85 + idx * 60;
    tile.y = 295;
  });

  state.items.escape--;
  sound.item();
  return true;
}

// シャッフル：盤面に残っているタイルの絵柄だけをランダムに入れ替える
export function useShuffleItem() {
  if (!state.isPlaying || state.items.shuffle <= 0) {
    return false;
  }

  const activeTiles = state.tiles.filter((t) => !t.removed);
  if (activeTiles.length <= 1) return false;

  const icons = activeTiles.map((t) => t.icon).sort(() => Math.random() - 0.5);
  activeTiles.forEach((tile, idx) => {
    tile.icon = icons[idx];
  });

  state.items.shuffle--;
  sound.item();
  return true;
}

