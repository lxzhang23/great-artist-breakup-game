const elements = {
  startScreen: document.querySelector("#start-screen"),
  coverScreen: document.querySelector("#cover-screen"),
  gameScreen: document.querySelector("#game-screen"),
  portalButton: document.querySelector("#portal-game-button"),
  startButton: document.querySelector("#start-button"),
  portalBackButton: document.querySelector("#portal-back-button"),
  backButton: document.querySelector("#back-button"),
  restartButton: document.querySelector("#restart-button"),
  musicButton: document.querySelector("#music-button"),
  backgroundMusic: document.querySelector("#background-music"),
  portalMusic: document.querySelector("#portal-music"),
  portalMusicButton: document.querySelector("#portal-music-button"),
  resultRestartButton: document.querySelector("#result-restart-button"),
  progressValue: document.querySelector("#progress-value"),
  timeValue: document.querySelector("#time-value"),
  distanceValue: document.querySelector("#distance-value"),
  speedValue: document.querySelector("#speed-value"),
  distancePanel: document.querySelector(".distance-panel"),
  distanceMarker: document.querySelector(".distance-track__marker"),
  gameMessage: document.querySelector("#game-message"),
  gameWorld: document.querySelector("#game-world"),
  terrainStatus: document.querySelector("#terrain-status"),
  terrainSelect: document.querySelector("#terrain-select"),
  marina: document.querySelector("#marina-character"),
  ulay: document.querySelector("#ulay-character"),
  debugButton: document.querySelector("#debug-button"),
  debugPanel: document.querySelector("#debug-panel"),
  debugClose: document.querySelector("#debug-close"),
  applyDebugButton: document.querySelector("#apply-debug-button"),
  debugSummary: document.querySelector("#debug-summary"),
  resultOverlay: document.querySelector("#result-overlay"),
  resultCard: document.querySelector("#result-card"),
  resultTitle: document.querySelector("#result-title"),
  resultDetail: document.querySelector("#result-detail"),
  countdownOverlay: document.querySelector("#countdown-overlay"),
  countdownValue: document.querySelector("#countdown-value"),
  pauseButton: document.querySelector("#pause-button"),
  pauseOverlay: document.querySelector("#pause-overlay"),
  resumeButton: document.querySelector("#resume-button"),
};

const tuning = {
  playerSpeed: 118,
  tapBoost: 120,
  ulaySpeed: 100,
  initialGap: 100,
  uphillPenalty: 12,
  downhillBoost: 6,
  terrain: "flat",
  terrainMode: "fixed",
  courseLength: 4500,
  startDelay: 0.5,
  entryDuration: 1.2,
  tapPulseDuration: 0.14,
  tapAccelerationWindow: 650,
  tapMaximumInterval: 150,
  timeLimit: 60,
};

const SETTINGS_STORAGE_KEY = "artist-breakup-game:tuning:v1";
let musicEnabled = true;
let portalMusicEnabled = true;

elements.backgroundMusic.volume = 0.34;
elements.portalMusic.volume = 0.42;

function playPortalMusic() {
  if (!portalMusicEnabled) return;
  elements.portalMusic.play().then(() => {
    elements.portalMusicButton.textContent = "首頁音樂：開";
  }).catch(() => {
    elements.portalMusicButton.textContent = "首頁音樂：播放";
  });
}

function togglePortalMusic() {
  if (portalMusicEnabled && elements.portalMusic.paused) {
    playPortalMusic();
    return;
  }
  portalMusicEnabled = !portalMusicEnabled;
  elements.portalMusicButton.setAttribute("aria-pressed", String(portalMusicEnabled));
  elements.portalMusicButton.textContent = portalMusicEnabled ? "首頁音樂：開" : "首頁音樂：關";
  if (portalMusicEnabled) playPortalMusic();
  else elements.portalMusic.pause();
}

function playBackgroundMusic() {
  if (!musicEnabled) return;
  elements.backgroundMusic.play().catch(() => {
    elements.musicButton.textContent = "音樂：點擊播放";
  });
}

function toggleBackgroundMusic() {
  musicEnabled = !musicEnabled;
  elements.musicButton.setAttribute("aria-pressed", String(musicEnabled));
  elements.musicButton.textContent = musicEnabled ? "音樂：開" : "音樂：關";
  if (musicEnabled) playBackgroundMusic();
  else elements.backgroundMusic.pause();
}

function playFailureSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.setValueAtTime(0.18, context.currentTime);
  master.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.9);
  master.connect(context.destination);

  [196, 147, 98].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + index * 0.18;
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.42, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + 0.3);
  });
  window.setTimeout(() => context.close(), 1400);
}

function setGamePaused(shouldPause) {
  if (state.status !== "running" || state.paused === shouldPause) return;
  const now = performance.now();
  if (shouldPause) {
    state.paused = true;
    state.pausedAt = now;
    state.playerVelocity = 0;
    state.tapVelocity = 0;
    state.movementPulseUntil = 0;
    elements.pauseOverlay.hidden = false;
    elements.pauseButton.textContent = "▶";
    elements.pauseButton.setAttribute("aria-label", "繼續遊戲");
    elements.resumeButton.focus();
    return;
  }

  state.startTime += now - state.pausedAt;
  state.lastTime = now;
  state.paused = false;
  elements.pauseOverlay.hidden = true;
  elements.pauseButton.textContent = "Ⅱ";
  elements.pauseButton.setAttribute("aria-label", "暫停遊戲");
  elements.pauseButton.focus();
}

const debugControls = [
  ["playerSpeed", "player-speed-input", "player-speed-output"],
  ["tapBoost", "tap-boost-input", "tap-boost-output"],
  ["ulaySpeed", "ulay-speed-input", "ulay-speed-output"],
  ["initialGap", "initial-gap-input", "initial-gap-output"],
  ["uphillPenalty", "uphill-penalty-input", "uphill-penalty-output"],
  ["downhillBoost", "downhill-boost-input", "downhill-boost-output"],
  ["courseLength", "course-length-input", "course-length-output"],
].map(([key, inputId, outputId]) => ({
  key,
  input: document.querySelector(`#${inputId}`),
  output: document.querySelector(`#${outputId}`),
}));

function restoreSavedTuning() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return;

    debugControls.forEach(({ key, input }) => {
      const savedValue = Number(saved[key]);
      if (!Number.isFinite(savedValue)) return;
      tuning[key] = clamp(savedValue, Number(input.min), Number(input.max));
    });

    const allowedTerrainModes = ["fixed", "random", "flat", "uphill", "downhill"];
    if (allowedTerrainModes.includes(saved.terrainMode)) {
      tuning.terrainMode = saved.terrainMode;
    }
  } catch (error) {
    console.warn("無法讀取已保存的遊戲設定。", error);
  }
}

function saveTuning() {
  const savedSettings = Object.fromEntries(
    debugControls.map(({ key }) => [key, tuning[key]]),
  );
  savedSettings.terrainMode = tuning.terrainMode;

  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(savedSettings));
  } catch (error) {
    console.warn("無法保存遊戲設定。", error);
  }
}

restoreSavedTuning();

const state = {
  status: "idle",
  paused: false,
  pausedAt: 0,
  startTime: 0,
  lastTime: 0,
  playerPosition: 0,
  playerVelocity: 0,
  gap: tuning.initialGap,
  ulayActive: false,
  ulayEntering: false,
  ulayEntryStart: 0,
  terrainPlan: [],
  lastTapAt: { left: 0, right: 0 },
  tapVelocity: 0,
  movementPulseUntil: 0,
  animationFrame: null,
  countdownTimer: null,
  countdownToken: 0,
};

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function createTerrainPlan() {
  if (tuning.terrainMode === "fixed") {
    return [
      "flat",
      "uphill",
      "flat",
      "downhill",
      "flat",
      "uphill",
      "flat",
      "uphill",
      "downhill",
    ];
  }

  const randomMiddle = shuffle([
    "uphill",
    "uphill",
    "uphill",
    "downhill",
    "downhill",
    "downhill",
  ]);
  return ["flat", ...randomMiddle, "flat"];
}

function updateTerrainFromProgress() {
  if (tuning.terrainMode !== "random" && tuning.terrainMode !== "fixed") {
    tuning.terrain = tuning.terrainMode;
    return;
  }

  const progress = clamp(state.playerPosition / tuning.courseLength, 0, 0.9999);
  const segmentIndex = Math.floor(progress * state.terrainPlan.length);
  tuning.terrain = state.terrainPlan[segmentIndex] ?? "flat";
}

function getElapsed(now) {
  return Math.max(0, (now - state.startTime) / 1000);
}

function getTerrainMultiplier() {
  if (tuning.terrain === "uphill") return 1 - tuning.uphillPenalty / 100;
  if (tuning.terrain === "downhill") return 1 + tuning.downhillBoost / 100;
  return 1;
}

function getRouteImageY(imageX) {
  const points = [
    [0, 492], [220, 492], [490, 335], [550, 400], [720, 400], [850, 490],
    [1120, 490], [1270, 400], [1530, 400], [1710, 280], [1950, 490], [2172, 490],
  ];
  const x = clamp(imageX, points[0][0], points.at(-1)[0]);
  for (let index = 0; index < points.length - 1; index += 1) {
    const [startX, startY] = points[index];
    const [endX, endY] = points[index + 1];
    if (x <= endX) {
      const amount = (x - startX) / (endX - startX || 1);
      return startY + (endY - startY) * amount;
    }
  }
  return points.at(-1)[1];
}

function getRouteBottom(screenPercent, progress) {
  const worldHeight = elements.gameWorld.clientHeight || 540;
  return worldHeight * 0.27;
}

function getPlayerVelocity(now) {
  return now < state.movementPulseUntil ? state.tapVelocity : 0;
}

function triggerTapMovement(direction, now) {
  const previousTap = state.lastTapAt[direction];
  const interval = previousTap > 0 ? now - previousTap : tuning.tapAccelerationWindow;
  const acceleration = clamp(
    (tuning.tapAccelerationWindow - interval) /
      (tuning.tapAccelerationWindow - tuning.tapMaximumInterval),
    0,
    1,
  );
  const directionSign = direction === "right" ? 1 : -1;
  const baseSpeed = direction === "right" ? tuning.playerSpeed : tuning.playerSpeed * 0.72;

  state.lastTapAt[direction] = now;
  state.tapVelocity =
    directionSign * (baseSpeed + tuning.tapBoost * acceleration) * getTerrainMultiplier();
  state.movementPulseUntil = now + tuning.tapPulseDuration * 1000;
}

function describeSpeed(velocity) {
  return Number(velocity.toFixed(1)).toString();
}

function describeDistance() {
  if (state.gap <= 85) return `${Math.max(0, Math.round(state.gap))}・危險`;
  if (state.gap <= 170) return `${Math.round(state.gap)}・接近`;
  return `${Math.round(state.gap)}・安全`;
}

function updateTerrainStatus() {
  if (tuning.terrain === "uphill") {
    elements.terrainStatus.textContent = `上坡 －${tuning.uphillPenalty}%`;
    elements.terrainStatus.dataset.terrain = "uphill";
    return;
  }
  if (tuning.terrain === "downhill") {
    elements.terrainStatus.textContent = `下坡 ＋${tuning.downhillBoost}%`;
    elements.terrainStatus.dataset.terrain = "downhill";
    return;
  }
  elements.terrainStatus.textContent = "平路";
  elements.terrainStatus.dataset.terrain = "flat";
}

function updateDistanceStyle() {
  elements.distancePanel.classList.toggle("is-danger", state.gap <= 85);
  elements.distancePanel.classList.toggle(
    "is-warning",
    state.gap > 85 && state.gap <= 170,
  );

  const visibleMeters = clamp(state.gap, 0, 100);
  const markerPercent = 8 + (visibleMeters / 100) * 80;
  elements.distanceMarker.style.left = `${markerPercent}%`;
}

function updateCharacterPositions(now) {
  const progress = clamp(state.playerPosition / tuning.courseLength, 0, 1);
  const visibleMeters = clamp(state.gap, 0, 100);
  const marinaLeft = 52;
  const visualGap = 4 + (visibleMeters / 100) * 30;
  const targetUlayLeft = marinaLeft - visualGap;
  let ulayLeft = targetUlayLeft;

  if (state.ulayEntering) {
    const entryProgress = clamp(
      (now - state.ulayEntryStart) / (tuning.entryDuration * 1000),
      0,
      1,
    );
    const easedProgress = 1 - (1 - entryProgress) ** 3;
    ulayLeft = -6 + (targetUlayLeft + 6) * easedProgress;
    if (entryProgress >= 1) state.ulayEntering = false;
  }

  elements.gameWorld.style.setProperty("--far-shift", `${-progress * 4}%`);
  elements.gameWorld.style.setProperty("--near-shift", `${-progress * 9}%`);
  elements.gameWorld.style.setProperty("--route-position", `${progress * 100}%`);
  elements.gameWorld.style.setProperty("--platform-shift", `${Math.round(-progress * 420)}px`);
  const marinaBottom = getRouteBottom(marinaLeft, progress);
  const ulayBottom = getRouteBottom(ulayLeft, progress);
  elements.marina.style.setProperty("--marina-bottom", `${marinaBottom.toFixed(1)}px`);
  elements.ulay.style.setProperty("--ulay-bottom", `${ulayBottom.toFixed(1)}px`);
  elements.gameWorld.style.setProperty("--marina-left", `${marinaLeft}%`);
  elements.gameWorld.style.setProperty("--ulay-left", `${ulayLeft}%`);
  elements.gameWorld.style.setProperty(
    "--finish-opacity",
    progress > 0.82 ? String(clamp((progress - 0.82) / 0.08, 0, 1)) : "0",
  );
  elements.gameWorld.style.setProperty(
    "--finish-offset",
    `${Math.round(clamp((0.94 - progress) * 850, 0, 80))}px`,
  );

  elements.ulay.classList.toggle("is-waiting", !state.ulayActive);
  elements.ulay.classList.toggle("is-entering", state.ulayEntering);
  elements.marina.classList.toggle("is-running", state.playerVelocity !== 0 && state.status === "running");
  elements.ulay.classList.toggle("is-running", state.ulayActive && state.status === "running");
}

function updateHud(now) {
  const elapsed = state.status === "idle" ? 0 : getElapsed(now);
  const progress = clamp(state.playerPosition / tuning.courseLength, 0, 1);
  const remaining = Math.max(0, Math.ceil(tuning.timeLimit - elapsed));

  elements.progressValue.textContent = `${Math.floor(progress * 100)}%`;
  elements.timeValue.textContent = `${remaining}秒`;
  elements.distanceValue.textContent = describeDistance();
  elements.speedValue.textContent = describeSpeed(state.playerVelocity);

  if (!state.ulayActive && state.status === "running") {
    const entranceCountdown = Math.max(0, Math.ceil(tuning.startDelay - elapsed));
    elements.gameMessage.textContent = `烏雷將在 ${entranceCountdown} 秒後出現`;
  } else if (state.status === "running" && state.ulayEntering) {
    elements.gameMessage.textContent = "烏雷正從左側跑入畫面";
  } else if (state.status === "running" && state.gap <= 85) {
    elements.gameMessage.textContent = "前任就在身後，繼續向右！";
  } else if (state.status === "running") {
    elements.gameMessage.textContent = "保持移動，不要回頭";
  }

  updateDistanceStyle();
  updateTerrainStatus();
  updateCharacterPositions(now);
}

function finishGame(result, reason) {
  state.status = result;
  state.playerVelocity = 0;
  state.tapVelocity = 0;
  state.movementPulseUntil = 0;
  elements.marina.classList.remove("is-running");
  elements.ulay.classList.remove("is-running");
  elements.pauseOverlay.hidden = true;
  elements.pauseButton.textContent = "Ⅱ";

  if (result === "won") {
    elements.resultCard.className = "result-card is-success";
    elements.resultTitle.textContent = "恭喜你成為了大藝術家";
    elements.resultDetail.textContent = `分手成功。你在 ${reason} 抵達了長城的另一端。`;
    elements.gameMessage.textContent = "已抵達分手終點";
  } else {
    state.gap = 0;
    elements.ulay.classList.add("is-caught");
    elements.resultCard.className = "result-card is-failure";
    elements.resultTitle.textContent = "愛情阻擋了你的藝術之路";
    elements.resultDetail.textContent = "分手失敗";
    elements.gameMessage.textContent = "烏雷追上了你";
    playFailureSound();
  }

  updateHud(performance.now());
  elements.resultOverlay.hidden = false;
  elements.resultRestartButton.focus();
}

function gameLoop(now) {
  if (state.status !== "running") return;
  if (state.paused) {
    state.animationFrame = requestAnimationFrame(gameLoop);
    return;
  }

  const deltaSeconds = clamp((now - state.lastTime) / 1000, 0, 0.05);
  state.lastTime = now;
  const elapsed = getElapsed(now);

  if (!state.ulayActive && elapsed >= tuning.startDelay) {
    state.ulayActive = true;
    state.ulayEntering = true;
    state.ulayEntryStart = now;
  }

  updateTerrainFromProgress();
  state.playerVelocity = getPlayerVelocity(now);
  const previousPosition = state.playerPosition;
  state.playerPosition = clamp(
    state.playerPosition + state.playerVelocity * deltaSeconds,
    0,
    tuning.courseLength,
  );
  const playerDelta = state.playerPosition - previousPosition;

  if (state.ulayActive) {
    state.gap += playerDelta - tuning.ulaySpeed * deltaSeconds;
  } else {
    state.gap += playerDelta;
  }

  if (state.playerPosition >= tuning.courseLength) {
    finishGame("won", `${elapsed.toFixed(1)} 秒`);
    return;
  }

  if (state.ulayActive && state.gap <= 0) {
    finishGame("lost", "你停留或後退太久，兩人的距離歸零。分手失敗。");
    return;
  }

  if (elapsed >= tuning.timeLimit) {
    finishGame("lost", "60 秒已到，烏雷追上了你。分手失敗。");
    return;
  }

  updateHud(now);
  state.animationFrame = requestAnimationFrame(gameLoop);
}

function startCountdown() {
  const token = ++state.countdownToken;
  const sequence = ["3", "2", "1", "開始！"];
  let step = 0;
  elements.countdownOverlay.hidden = false;
  elements.countdownValue.textContent = sequence[step];
  elements.gameMessage.textContent = "準備分手";

  const advance = () => {
    if (token !== state.countdownToken) return;
    step += 1;
    if (step < sequence.length) {
      elements.countdownValue.textContent = sequence[step];
      state.countdownTimer = window.setTimeout(advance, step === 3 ? 450 : 700);
      return;
    }
    elements.countdownOverlay.hidden = true;
    const now = performance.now();
    state.status = "running";
    state.startTime = now;
    state.lastTime = now;
    updateHud(now);
    state.animationFrame = requestAnimationFrame(gameLoop);
  };

  state.countdownTimer = window.setTimeout(advance, 700);
}

function resetGame() {
  if (state.animationFrame) cancelAnimationFrame(state.animationFrame);
  if (state.countdownTimer) clearTimeout(state.countdownTimer);
  state.countdownToken += 1;

  const now = performance.now();
  state.status = "countdown";
  state.paused = false;
  state.pausedAt = 0;
  state.startTime = now;
  state.lastTime = now;
  state.playerPosition = 0;
  state.playerVelocity = 0;
  state.gap = tuning.initialGap;
  state.ulayActive = false;
  state.ulayEntering = false;
  state.ulayEntryStart = 0;
  state.terrainPlan = createTerrainPlan();
  updateTerrainFromProgress();
  state.lastTapAt.left = 0;
  state.lastTapAt.right = 0;
  state.tapVelocity = 0;
  state.movementPulseUntil = 0;

  elements.resultOverlay.hidden = true;
  elements.countdownOverlay.hidden = true;
  elements.pauseOverlay.hidden = true;
  elements.pauseButton.textContent = "Ⅱ";
  elements.debugPanel.hidden = true;
  elements.debugButton.setAttribute("aria-expanded", "false");
  elements.ulay.classList.remove("is-caught", "is-running");
  elements.ulay.classList.add("is-waiting");
  elements.marina.classList.remove("is-running");
  updateHud(now);
  startCountdown();
}

function showGame() {
  elements.startScreen.hidden = true;
  elements.startScreen.classList.remove("is-active");
  elements.coverScreen.hidden = true;
  elements.coverScreen.classList.remove("is-active");
  elements.gameScreen.hidden = false;
  elements.gameScreen.classList.add("is-active");
  elements.portalMusic.pause();
  playBackgroundMusic();
  resetGame();
}

function showStartScreen() {
  if (state.animationFrame) cancelAnimationFrame(state.animationFrame);
  state.status = "idle";
  state.tapVelocity = 0;
  state.movementPulseUntil = 0;
  elements.backgroundMusic.pause();
  elements.gameScreen.hidden = true;
  elements.gameScreen.classList.remove("is-active");
  elements.startScreen.hidden = true;
  elements.startScreen.classList.remove("is-active");
  elements.coverScreen.hidden = false;
  elements.coverScreen.classList.add("is-active");
  elements.startButton.focus();
}

function openGameCover() {
  elements.portalMusic.pause();
  elements.startScreen.hidden = true;
  elements.startScreen.classList.remove("is-active");
  elements.coverScreen.hidden = false;
  elements.coverScreen.classList.add("is-active");
  elements.startButton.focus();
}

function showPortal() {
  elements.backgroundMusic.pause();
  elements.coverScreen.hidden = true;
  elements.coverScreen.classList.remove("is-active");
  elements.startScreen.hidden = false;
  elements.startScreen.classList.add("is-active");
  playPortalMusic();
  elements.portalButton.focus();
}

function pauseForDebug() {
  if (state.status === "running" && !state.paused) {
    state.paused = true;
    state.pausedAt = performance.now();
    state.playerVelocity = 0;
    state.tapVelocity = 0;
    state.movementPulseUntil = 0;
  }
}

function resumeFromDebug() {
  if (state.status === "running" && state.paused) {
    const now = performance.now();
    state.startTime += now - state.pausedAt;
    state.lastTime = now;
    state.paused = false;
  }
}

function openDebugPanel() {
  pauseForDebug();
  elements.debugPanel.hidden = false;
  elements.debugButton.setAttribute("aria-expanded", "true");
  updateDebugSummary();
  elements.debugClose.focus();
}

function closeDebugPanel() {
  elements.debugPanel.hidden = true;
  elements.debugButton.setAttribute("aria-expanded", "false");
  resumeFromDebug();
  elements.debugButton.focus();
}

function readDebugValues() {
  return Object.fromEntries(
    debugControls.map(({ key, input }) => [key, Number(input.value)]),
  );
}

function updateDebugSummary() {
  const values = readDebugValues();
  const selectedTerrain = elements.terrainSelect.value;
  const uphillMultiplier = 1 - values.uphillPenalty / 100;
  const downhillMultiplier = 1 + values.downhillBoost / 100;
  const randomRouteMultiplier = (2 + 3 * uphillMultiplier + 3 * downhillMultiplier) / 8;
  const fixedRouteMultiplier = (4 + 3 * uphillMultiplier + 2 * downhillMultiplier) / 9;
  const selectedMultiplier =
    selectedTerrain === "uphill"
      ? uphillMultiplier
      : selectedTerrain === "downhill"
        ? downhillMultiplier
        : selectedTerrain === "random"
          ? randomRouteMultiplier
          : selectedTerrain === "fixed"
            ? fixedRouteMultiplier
          : 1;
  const stopBuffer = values.initialGap / values.ulaySpeed;
  const stairSpeed = values.playerSpeed * (1 - values.uphillPenalty / 100);
  const downhillSpeed = values.playerSpeed * (1 + values.downhillBoost / 100);
  const normalTapDistance = values.playerSpeed * tuning.tapPulseDuration * selectedMultiplier;
  const fastestTapSpeed = (values.playerSpeed + values.tapBoost) * selectedMultiplier;
  const fastestTapDistance = fastestTapSpeed * tuning.tapPulseDuration;

  elements.debugSummary.innerHTML = [
    selectedTerrain === "fixed" ? "固定路線：<strong>平路 → 上樓 → 平路 → 下樓 → 平路 → 上樓 → 平路 → 上樓 → 下樓</strong>" : null,
    selectedTerrain === "random" ? "每局路線：<strong>平路＋隨機排列的 3 段上樓、3 段下樓＋平路</strong>" : null,
    `普通單次點按位移：約 <strong>${normalTapDistance.toFixed(1)}</strong>`,
    `最快連點單次位移：約 <strong>${fastestTapDistance.toFixed(1)}</strong>（瞬時速度 ${fastestTapSpeed.toFixed(1)}）`,
    `點按間隔低於 <strong>${tuning.tapAccelerationWindow} 毫秒</strong>開始加速，${tuning.tapMaximumInterval} 毫秒達到上限`,
    `長按方向鍵：<strong>只觸發第一次，之後速度歸零</strong>`,
    `開局停留約 <strong>${stopBuffer.toFixed(1)} 秒</strong>會被追上`,
    `上樓基礎瞬時速度：<strong>${stairSpeed.toFixed(1)}</strong>`,
    `下樓基礎瞬時速度：<strong>${downhillSpeed.toFixed(1)}</strong>`,
  ].filter(Boolean).join("<br>");
}

function formatDebugOutput(key, value) {
  if (key === "uphillPenalty" || key === "downhillBoost") return `${value}%`;
  return String(value);
}

function applyDebugValues() {
  Object.assign(tuning, readDebugValues());
  tuning.terrainMode = elements.terrainSelect.value;
  debugControls.forEach(({ key, input, output }) => {
    output.value = formatDebugOutput(key, input.value);
  });
  saveTuning();
  resetGame();
}

function syncDebugControlsFromTuning() {
  debugControls.forEach(({ key, input, output }) => {
    input.value = String(tuning[key]);
    output.value = formatDebugOutput(key, tuning[key]);
  });
  elements.terrainSelect.value = tuning.terrainMode;
}

function handleKeyDown(event) {
  if (state.status !== "running" || state.paused) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  if (event.repeat) return;

  triggerTapMovement(event.key === "ArrowRight" ? "right" : "left", performance.now());
}

function handleKeyUp(event) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
}

elements.portalButton.addEventListener("click", openGameCover);
elements.startButton.addEventListener("click", showGame);
elements.portalBackButton.addEventListener("click", showPortal);
elements.backButton.addEventListener("click", showStartScreen);
elements.restartButton.addEventListener("click", resetGame);
elements.musicButton.addEventListener("click", toggleBackgroundMusic);
elements.portalMusicButton.addEventListener("click", togglePortalMusic);
elements.startScreen.addEventListener("pointerdown", () => {
  if (portalMusicEnabled && elements.portalMusic.paused) playPortalMusic();
}, { once: true });
window.addEventListener("keydown", () => {
  if (portalMusicEnabled && elements.portalMusic.paused && !elements.startScreen.hidden) playPortalMusic();
}, { once: true });
elements.pauseButton.addEventListener("click", () => setGamePaused(!state.paused));
elements.resumeButton.addEventListener("click", () => setGamePaused(false));
elements.resultRestartButton.addEventListener("click", resetGame);
elements.debugButton.addEventListener("click", () => {
  if (elements.debugPanel.hidden) openDebugPanel();
  else closeDebugPanel();
});
elements.debugClose.addEventListener("click", closeDebugPanel);
elements.applyDebugButton.addEventListener("click", applyDebugValues);

debugControls.forEach(({ key, input, output }) => {
  input.addEventListener("input", () => {
    output.value = formatDebugOutput(key, input.value);
    updateDebugSummary();
  });
});

elements.terrainSelect.addEventListener("change", () => {
  tuning.terrainMode = elements.terrainSelect.value;
  if (tuning.terrainMode === "random" || tuning.terrainMode === "fixed") {
    state.terrainPlan = createTerrainPlan();
  }
  updateTerrainFromProgress();
  updateTerrainStatus();
  updateDebugSummary();
});

window.addEventListener("keydown", handleKeyDown, { passive: false });
window.addEventListener("keyup", handleKeyUp, { passive: false });
window.addEventListener("blur", () => {
  state.tapVelocity = 0;
  state.movementPulseUntil = 0;
});

syncDebugControlsFromTuning();
updateDebugSummary();
playPortalMusic();
