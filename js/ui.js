import { GAME_CONFIG } from "./config.js";
import { state } from "./state.js";
import { isTileBlocked } from "./board.js";

export const els = {
  homeScreen: document.getElementById("home-screen"),
  gameScreen: document.getElementById("game-screen"),
  btnModeMain: document.getElementById("btn-mode-main"),
  btnModeFree: document.getElementById("btn-mode-free"),
  mainModeInfo: document.getElementById("main-mode-info"),
  freeModeInfo: document.getElementById("free-mode-info"),
  mainClearCount: document.getElementById("main-clear-count"),
  nextStageNum: document.getElementById("next-stage-num"),
  difficultySelect: document.getElementById("difficulty-select"),
  btnStart: document.getElementById("btn-start"),
  btnBackHome: document.getElementById("btn-back-home"),
  btnMute: document.getElementById("btn-mute"),
  stageBadge: document.getElementById("stage-badge"),
  streakCount: document.getElementById("streak-count"),
  timerDisplay: document.getElementById("timer-display"),
  bossBanner: document.getElementById("boss-banner"),
  boardContainer: document.getElementById("board-container"),
  dockContainer: document.getElementById("dock-container"),
  btnItemUndo: document.getElementById("btn-item-undo"),
  btnItemEscape: document.getElementById("btn-item-escape"),
  btnItemShuffle: document.getElementById("btn-item-shuffle"),
  countUndo: document.getElementById("count-undo"),
  countEscape: document.getElementById("count-escape"),
  countShuffle: document.getElementById("count-shuffle"),
  resultModal: document.getElementById("result-modal"),
  modalTitle: document.getElementById("modal-title"),
  modalDesc: document.getElementById("modal-desc"),
  btnContinue: document.getElementById("btn-continue"),
  btnNext: document.getElementById("btn-next"),
  btnRetry: document.getElementById("btn-retry"),
  btnModalHome: document.getElementById("btn-modal-home")
};

export function updateHomeUI() {
  els.btnModeMain.classList.toggle("active", state.mode === "main");
  els.btnModeFree.classList.toggle("active", state.mode === "free");

  if (state.mode === "main") {
    els.mainModeInfo.classList.remove("hidden");
    els.freeModeInfo.classList.add("hidden");
    els.mainClearCount.textContent = state.mainClearCount;
    els.nextStageNum.textContent = state.mainClearCount + 1;
  } else {
    els.mainModeInfo.classList.add("hidden");
    els.freeModeInfo.classList.remove("hidden");
  }
}

export function showScreen(screenName) {
  els.homeScreen.classList.toggle("active", screenName === "home");
  els.gameScreen.classList.toggle("active", screenName === "game");
}

export function setBossEffect(isBoss) {
  if (isBoss) {
    document.body.classList.add("boss-mode");
    els.bossBanner.classList.remove("hidden");
    setTimeout(() => els.bossBanner.classList.add("hidden"), 2200);
  } else {
    document.body.classList.remove("boss-mode");
    els.bossBanner.classList.add("hidden");
  }
}

export function updateHeaderStatus(stageText) {
  if (stageText) els.stageBadge.textContent = stageText;
  els.streakCount.textContent = state.streak;
  els.timerDisplay.textContent = state.timeLeft;
}

export function updateItemButtons() {
  els.countUndo.textContent = state.items.undo;
  els.countEscape.textContent = state.items.escape;
  els.countShuffle.textContent = state.items.shuffle;

  els.btnItemUndo.disabled = state.items.undo <= 0 || state.history.length === 0;
  els.btnItemEscape.disabled = state.items.escape <= 0 || state.dock.length === 0;
  els.btnItemShuffle.disabled = state.items.shuffle <= 0;
}

export function renderBoard(onSelectTile) {
  els.boardContainer.innerHTML = "";
  const sorted = [...state.tiles].sort((a, b) => a.z - b.z || a.y - b.y);

  sorted.forEach((tile) => {
    if (tile.removed) return;
    const div = document.createElement("div");
    div.className = "tile";
    div.style.left = `${tile.x}px`;
    div.style.top = `${tile.y}px`;
    div.style.zIndex = tile.z * 10;
    div.textContent = tile.icon;

    if (isTileBlocked(tile, state.tiles)) {
      div.classList.add("blocked");
    } else {
      div.addEventListener("click", () => onSelectTile(tile));
    }

    els.boardContainer.appendChild(div);
  });
}

export function renderDock() {
  els.dockContainer.innerHTML = "";
  for (let i = 0; i < GAME_CONFIG.MAX_DOCK_SIZE; i++) {
    const slot = document.createElement("div");
    slot.className = "dock-slot";
    if (state.dock[i]) {
      slot.classList.add("filled");
      slot.textContent = state.dock[i].icon;
    }
    els.dockContainer.appendChild(slot);
  }
}

export function showResultModal(isClear, message) {
  els.resultModal.classList.remove("hidden");
  els.modalDesc.textContent = message;

  if (isClear) {
    els.modalTitle.textContent = "🎉 STAGE CLEAR!";
    els.btnNext.classList.remove("hidden");
    els.btnRetry.classList.add("hidden");
    els.btnContinue.classList.add("hidden");
  } else {
    els.modalTitle.textContent = "💀 GAME OVER";
    els.btnNext.classList.add("hidden");
    els.btnRetry.classList.remove("hidden");
    els.btnContinue.classList.remove("hidden");
  }
}

export function hideResultModal() {
  els.resultModal.classList.add("hidden");
}

