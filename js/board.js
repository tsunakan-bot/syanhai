import { GENRES, GAME_CONFIG } from "./config.js";

// ランダムなジャンルと積み上がりパターンで盤面を生成
export function createBoardTiles(totalTiles, typeCount, isHard) {
  const genreKeys = Object.keys(GENRES);
  const randomGenre = GENRES[genreKeys[Math.floor(Math.random() * genreKeys.length)]];
  const selectedIcons = [...randomGenre].sort(() => Math.random() - 0.5).slice(0, typeCount);

  let iconPool = [];
  const sets = totalTiles / GAME_CONFIG.MATCH_COUNT;
  for (let i = 0; i < sets; i++) {
    const icon = selectedIcons[i % selectedIcons.length];
    for (let j = 0; j < GAME_CONFIG.MATCH_COUNT; j++) {
      iconPool.push(icon);
    }
  }

  // 難易度に応じたシャッフル調整
  if (!isHard) {
    iconPool.sort(() => Math.random() - 0.5);
  } else {
    const interleaved = [];
    for (let offset = 0; offset < GAME_CONFIG.MATCH_COUNT; offset++) {
      for (let i = offset; i < iconPool.length; i += GAME_CONFIG.MATCH_COUNT) {
        interleaved.push(iconPool[i]);
      }
    }
    iconPool = interleaved;
  }

  const patternType = Math.floor(Math.random() * 3);
  const tiles = [];

  for (let i = 0; i < totalTiles; i++) {
    const layer = Math.floor(i / 14);
    let x, y;

    if (patternType === 0) {
      // ピラミッド型
      const cols = 6 - Math.min(layer, 3);
      const col = i % cols;
      const row = Math.floor((i % 14) / cols);
      x = 170 - (cols * 48) / 2 + col * 48 + (layer % 2) * 8;
      y = 40 + row * 56 - layer * 4;
    } else if (patternType === 1) {
      // ツインタワー型
      const isRight = i % 2 === 0;
      const localIdx = Math.floor(i / 2) % 9;
      x = (isRight ? 185 : 35) + (localIdx % 3) * 44;
      y = 50 + Math.floor(localIdx / 3) * 54 - layer * 5;
    } else {
      // ランダム積層型
      x = 30 + Math.floor(Math.random() * 6) * 46;
      y = 30 + Math.floor(Math.random() * 5) * 54 - layer * 3;
    }

    tiles.push({ id: i, x, y, z: layer, icon: iconPool[i], removed: false });
  }

  return tiles;
}

// 上にタイルが重なっているか判定
export function isTileBlocked(target, allTiles) {
  return allTiles.some((other) => {
    if (other.removed || other.id === target.id || other.z <= target.z) return false;
    return Math.abs(other.x - target.x) < 38 && Math.abs(other.y - target.y) < 44;
  });
}

// 待機ゾーン内の3つ揃いを消去して新しい配列を返す
export function resolveDockMatches(dock) {
  const counts = {};
  dock.forEach((t) => {
    counts[t.icon] = (counts[t.icon] || 0) + 1;
  });

  let updatedDock = [...dock];
  for (const [icon, count] of Object.entries(counts)) {
    if (count >= GAME_CONFIG.MATCH_COUNT) {
      let removed = 0;
      updatedDock = updatedDock.filter((t) => {
        if (t.icon === icon && removed < GAME_CONFIG.MATCH_COUNT) {
          removed++;
          return false;
        }
        return true;
      });
    }
  }
  return updatedDock;
}
