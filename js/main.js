import { GAME_CONFIG, DIFFICULTY_SETTINGS } from "./config.js";
import { state, incrementMainClearCount, resetRoundState } from "./state.js";
import { createBoardTiles, resolveDockMatches } from "./board.js";
import { sound } from "./sound.js";
import { useUndoItem, useEscapeItem, useShuffleItem } from "./items.js";
import {
  els,
  updateHomeUI,
  showScreen,
  setBossEffect,
  updateHeaderStatus,
  updateItemButtons,
  renderBoard,
  renderDock,
  showResultModal,
  hideResultModal
} from "./ui.js";

function init() {
  updateHomeUI();
  bindEvents();
}

function bindEvents() {
  els.btnModeMain.addEventListener("click", () => {
    state.mode = "main";
    updateHomeUI();
  });

  els.btnModeFree.addEventListener("click", () => {
    state.mode = "free";
    updateHomeUI();
  });

  els.btnStart.addEventListener("click", startGame);
  els.btnBackHome.addEventListener("click", returnHome);

  els.btnMute.addEventListener("click", () => {
    state.isMuted = !state.isMuted;
    els.btnMute.textContent = state.isMuted ? "🔇" : "🔊";
  });

  // アイテムメニューの開閉ボタン
  const toggleBtn = document.getElementById("btn-toggle-items");
  const itemDrawer = document.getElementById("item-drawer");
  if (toggleBtn && itemDrawer) {
    toggleBtn.addEventListener("click", () => {
      const isHidden = itemDrawer.classList.toggle("hidden");
      toggleBtn.textContent = isHidden
        ? "🎒 お助けアイテムを開く ▲"
        : "🎒 お助けアイテムを閉じる ▼";
      updateItemButtons();
    });
  }

  // お助けアイテムの各ボタン（イベント委譲で確実に反応させる）
  document.addEventListener("click", (e) => {
    const itemBtn = e.target.closest(".item-btn");
    if (!itemBtn || itemBtn.disabled) return;

    const itemType = itemBtn.dataset.item;
    let used = false;

    if (itemType === "undo") {
      used = useUndoItem();
    } else if (itemType === "escape") {
      used = useEscapeItem();
    } else if (itemType === "shuffle") {
      used = useShuffleItem();
    }

    if (used) {
      refreshPlayfield();
    }
  });

  els.btnNext.addEventListener("click", () => {
    hideResultModal();
    startGame();
  });

  els.btnRetry.addEventListener("click", () => {
    hideResultModal();
    startGame();
  });

  els.btnContinue.addEventListener("click", handleContinue);

  els.btnModalHome.addEventListener("click", () => {
    hideResultModal();
    returnHome();
  });
}

function returnHome() {
  clearInterval(state.timerId);
  state.isPlaying = false;
  setBossEffect(false);
  showScreen("home");
  updateHomeUI();
}

function startGame() {
  showScreen("game");

  // ステージ開始時はアイテムメニューを閉じた状態にリセット
  const toggleBtn = document.getElementById("btn-toggle-items");
  const itemDrawer = document.getElementById("item-drawer");
  if (toggleBtn && itemDrawer) {
    itemDrawer.classList.add("hidden");
    toggleBtn.textContent = "🎒 お助けアイテムを開く ▲";
  }

  let difficulty = "normal";
  let isBoss = false;
  let stageLabel = "";

  if (state.mode === "main") {
    const currentStage = state.mainClearCount + 1;
    stageLabel = `STAGE ${currentStage}`;
    if (currentStage % GAME_CONFIG.BOSS_INTERVAL === 0) {
      difficulty = "hard";
      isBoss = true;
    }
  } else {
    difficulty = els.difficultySelect.value;
    stageLabel = `FREE (${difficulty.toUpperCase()})`;
  }

  setBossEffect(isBoss);
  if (isBoss) sound.boss();

  const settings = DIFFICULTY_SETTINGS[difficulty];
  resetRoundState(settings.time);
  updateHeaderStatus(stageLabel);

  state.tiles = createBoardTiles(settings.total, settings.types, difficulty === "hard");
  refreshPlayfield();
  startTimer();
}

function handleSelectTile(tile) {
  if (!state.isPlaying || state.dock.length >= GAME_CONFIG.MAX_DOCK_SIZE) return;

  sound.select();
  tile.removed = true;
  state.history.push(tile.id);

  const sameIdx = state.dock.findIndex((item) => item.icon === tile.icon);
  if (sameIdx !== -1) {
    state.dock.splice(sameIdx, 0, tile);
  } else {
    state.dock.push(tile);
  }

  const { updatedDock, matched, matchedIds } = resolveDockMatches(state.dock);
  state.dock = updatedDock;

  if (matched) {
    sound.match();
    state.history = state.history.filter((id) => !matchedIds.has(id));
  }

  refreshPlayfield();
  checkGameStatus();
}

function refreshPlayfield() {
  renderBoard(handleSelectTile);
  renderDock();
  updateItemButtons();
}

function startTimer() {
  clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    if (!state.isPlaying) return;
    state.timeLeft--;
    els.timerDisplay.textContent = state.timeLeft;

    if (state.timeLeft <= 0) {
      endGame(false, "時間切れになってしまいました！");
    }
  }, 1000);
}

function checkGameStatus() {
  const remaining = state.tiles.filter((t) => !t.removed).length;
  if (remaining === 0) {
    endGame(true, "すべてのタイルをクリアしました！");
    return;
  }

  if (state.dock.length >= GAME_CONFIG.MAX_DOCK_SIZE) {
    endGame(false, "待機ゾーンがいっぱいになりました！");
  }
}

function endGame(isClear, message) {
  state.isPlaying = false;
  clearInterval(state.timerId);

  if (isClear) {
    sound.clear();
    state.streak++;
    if (state.mode === "main") {
      incrementMainClearCount();
    }
  } else {
    sound.gameOver();
    state.streak = 0;
  }

  showResultModal(isClear, message);
}

function handleContinue() {
  hideResultModal();
  state.timeLeft += GAME_CONFIG.CONTINUE_BONUS_TIME;
  els.timerDisplay.textContent = state.timeLeft;

  const returnTiles = state.dock.splice(0, GAME_CONFIG.CONTINUE_RETURN_TILES);
  const returnedIds = new Set(returnTiles.map((t) => t.id));
  state.history = state.history.filter((id) => !returnedIds.has(id));

  returnTiles.forEach((tile) => {
    tile.removed = false;
    tile.z += 1;
  });

  state.isPlaying = true;
  sound.item();
  refreshPlayfield();
  startTimer();
}

init();
