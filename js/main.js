import { GAME_CONFIG, DIFFICULTY_SETTINGS } from "./config.js";
import { state, incrementMainClearCount, resetRoundState } from "./state.js";
import { createBoardTiles, resolveDockMatches } from "./board.js";
import {
  els,
  updateHomeUI,
  showScreen,
  setBossEffect,
  updateHeaderStatus,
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

  const settings = DIFFICULTY_SETTINGS[difficulty];
  resetRoundState(settings.time);
  updateHeaderStatus(stageLabel);

  state.tiles = createBoardTiles(settings.total, settings.types, difficulty === "hard");
  refreshPlayfield();
  startTimer();
}

function handleSelectTile(tile) {
  if (!state.isPlaying || state.dock.length >= GAME_CONFIG.MAX_DOCK_SIZE) return;

  tile.removed = true;
  const sameIdx = state.dock.findIndex((item) => item.icon === tile.icon);
  if (sameIdx !== -1) {
    state.dock.splice(sameIdx, 0, tile);
  } else {
    state.dock.push(tile);
  }

  state.dock = resolveDockMatches(state.dock);
  refreshPlayfield();
  checkGameStatus();
}

function refreshPlayfield() {
  renderBoard(handleSelectTile);
  renderDock();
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
    state.streak++;
    if (state.mode === "main") {
      incrementMainClearCount();
    }
  } else {
    state.streak = 0;
  }

  showResultModal(isClear, message);
}

function handleContinue() {
  hideResultModal();
  state.timeLeft += GAME_CONFIG.CONTINUE_BONUS_TIME;
  els.timerDisplay.textContent = state.timeLeft;

  const returnTiles = state.dock.splice(0, GAME_CONFIG.CONTINUE_RETURN_TILES);
  returnTiles.forEach((tile) => {
    tile.removed = false;
    tile.z += 1;
  });

  state.isPlaying = true;
  refreshPlayfield();
  startTimer();
}

init();
