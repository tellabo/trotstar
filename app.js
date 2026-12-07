(() => {
  const boardEl = document.getElementById("puzzle-board");
  const singerSelectEl = document.getElementById("singer-select");
  const singerTagEl = document.getElementById("singer-tag");
  const singerTitleEl = document.getElementById("singer-title");
  const moveCountEl = document.getElementById("move-count");
  const timerDisplayEl = document.getElementById("timer-display");
  const streakCountEl = document.getElementById("streak-count");

  const clearOverlayEl = document.getElementById("clear-overlay");
  const clearSingerNameEl = document.getElementById("clear-singer-name");
  const clearCheerMsgEl = document.getElementById("clear-cheer-msg");
  const clearSummaryEl = document.getElementById("clear-summary");

  const nextRandomBtn = document.getElementById("next-random-btn");
  const shareBtn = document.getElementById("share-btn");
  const hintBtn = document.getElementById("hint-btn");
  const shuffleBtn = document.getElementById("shuffle-btn");
  const sizeBtns = document.querySelectorAll(".size-btn");
  const toastEl = document.getElementById("toast");

  let gridSize = 3;
  let currentSinger = null;
  let currentImageUrl = "";
  let tiles = []; // 현재 보드 상태 (원래 인덱스 배열)
  let selectedTilePos = null;
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let streak = Number(localStorage.getItem("trot_puzzle_streak") || 0);
  let isSolved = false;
  let recentIds = [];

  // 셀렉트 박스 초기화
  function initSingerSelect() {
    TROT_SINGERS.forEach((singer) => {
      const opt = document.createElement("option");
      opt.value = singer.id;
      opt.textContent = `🎤 ${singer.name} (${singer.titleBadge.split("·")[0].trim()})`;
      singerSelectEl.appendChild(opt);
    });
  }

  // 랜덤 가수 뽑기 (직전 출제 중복 방지)
  function pickRandomSinger() {
    const candidates = TROT_SINGERS.filter((s) => !recentIds.includes(s.id));
    const pool = candidates.length > 0 ? candidates : TROT_SINGERS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    recentIds.push(chosen.id);
    if (recentIds.length > Math.min(4, TROT_SINGERS.length - 1)) {
      recentIds.shift();
    }
    return chosen;
  }

  // 타이머 제어
  function startTimer() {
    stopTimer();
    seconds = 0;
    updateTimerText();
    timerId = setInterval(() => {
      seconds += 1;
      updateTimerText();
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateTimerText() {
    timerDisplayEl.textContent = formatTime(seconds);
  }

  function updateStatsUI() {
    moveCountEl.textContent = `${moves}회`;
    streakCountEl.textContent = `${streak}연승`;
  }

  // 퍼즐 섞기 (완성 상태가 그대로 나오지 않도록 보장)
  function createShuffledTiles(total) {
    const arr = Array.from({ length: total }, (_, i) => i);
    do {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    } while (arr.every((val, idx) => val === idx));
    return arr;
  }

  // 새 라운드 시작
  function startNewGame(forceSingerId = null) {
    const selectedVal = forceSingerId || singerSelectEl.value;
    if (selectedVal === "random") {
      currentSinger = pickRandomSinger();
    } else {
      currentSinger = TROT_SINGERS.find((s) => s.id === selectedVal) || pickRandomSinger();
    }

    currentImageUrl = buildSingerIllustrationDataUrl(currentSinger);
    singerTagEl.textContent = currentSinger.titleBadge;
    singerTitleEl.textContent = currentSinger.name;

    tiles = createShuffledTiles(gridSize * gridSize);
    selectedTilePos = null;
    moves = 0;
    isSolved = false;
    clearOverlayEl.classList.add("hidden");

    updateStatsUI();
    renderBoard(false);
    startTimer();
  }

  // 퍼즐 보드 렌더링 (5060 친화형: 두 조각 터치하여 자리 맞바꾸기 방식)
  function renderBoard(showPreview = false) {
    boardEl.innerHTML = "";
    boardEl.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;

    const total = gridSize * gridSize;
    const displayTiles = showPreview ? Array.from({ length: total }, (_, i) => i) : tiles;

    displayTiles.forEach((origIdx, boardPos) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("aria-label", `${boardPos + 1}번 위치 조각`);

      if (!showPreview && boardPos === selectedTilePos) {
        tile.classList.add("selected");
      }
      if (!showPreview && origIdx === boardPos) {
        tile.classList.add("correct-pos");
      }

      const row = Math.floor(origIdx / gridSize);
      const col = origIdx % gridSize;
      const posX = gridSize === 1 ? 0 : (col / (gridSize - 1)) * 100;
      const posY = gridSize === 1 ? 0 : (row / (gridSize - 1)) * 100;

      tile.style.backgroundImage = `url("${currentImageUrl}")`;
      tile.style.backgroundSize = `${gridSize * 100}% ${gridSize * 100}%`;
      tile.style.backgroundPosition = `${posX}% ${posY}%`;

      // 조각 원래 번호 힌트 표시 (쉬운 난이도 배려)
      const numTag = document.createElement("span");
      numTag.className = "tile-num";
      numTag.textContent = origIdx + 1;
      tile.appendChild(numTag);

      if (!showPreview) {
        tile.addEventListener("click", () => handleTileClick(boardPos));
      }

      boardEl.appendChild(tile);
    });
  }

  // 조각 클릭 핸들러 (탭-탭 스왑)
  function handleTileClick(boardPos) {
    if (isSolved) return;

    if (selectedTilePos === null) {
      selectedTilePos = boardPos;
      renderBoard(false);
      return;
    }

    if (selectedTilePos === boardPos) {
      selectedTilePos = null;
      renderBoard(false);
      return;
    }

    // 두 조각 위치 교환
    [tiles[selectedTilePos], tiles[boardPos]] = [tiles[boardPos], tiles[selectedTilePos]];
    selectedTilePos = null;
    moves += 1;
    updateStatsUI();
    renderBoard(false);

    checkClear();
  }

  // 클리어 판정
  function checkClear() {
    const completed = tiles.every((origIdx, boardPos) => origIdx === boardPos);
    if (!completed) return;

    isSolved = true;
    stopTimer();
    streak += 1;
    localStorage.setItem("trot_puzzle_streak", String(streak));
    updateStatsUI();

    clearSingerNameEl.textContent = `🎉 ${currentSinger.name} 완성!`;
    clearCheerMsgEl.textContent = `"${currentSinger.cheerMessage}"`;
    clearSummaryEl.textContent = `이동 ${moves}회 · ${formatTime(seconds)} 소요 · 현재 ${streak}연승!`;

    setTimeout(() => {
      clearOverlayEl.classList.remove("hidden");
    }, 280);
  }

  // 토스트 알림
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2600);
  }

  // 이벤트 바인딩
  singerSelectEl.addEventListener("change", () => {
    startNewGame();
  });

  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sizeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      gridSize = Number(btn.dataset.size);
      startNewGame();
    });
  });

  shuffleBtn.addEventListener("click", () => {
    startNewGame();
    showToast("퍼즐 조각을 새로 섞었습니다!");
  });

  nextRandomBtn.addEventListener("click", () => {
    singerSelectEl.value = "random";
    startNewGame("random");
  });

  shareBtn.addEventListener("click", async () => {
    const shareText = `[트롯 별빛 퍼즐] 🎤 '${currentSinger.name}' 얼굴 퍼즐을 ${moves}회(${formatTime(seconds)}) 만에 완성했어요! (현재 ${streak}연승 중 🏆)
나도 도전하기 👉 ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(shareText);
      showToast("결과 문구가 복사되었습니다! 카톡방에 붙여넣기 하세요 😊");
    } catch {
      showToast("복사에 실패했습니다. 화면을 캡처해 공유해 보세요!");
    }
  });

  // 원본 미리보기 (누르고 있는 동안 원본 표시)
  const startPreview = (e) => {
    e.preventDefault();
    if (!isSolved) renderBoard(true);
  };
  const endPreview = (e) => {
    e.preventDefault();
    if (!isSolved) renderBoard(false);
  };

  hintBtn.addEventListener("mousedown", startPreview);
  hintBtn.addEventListener("mouseup", endPreview);
  hintBtn.addEventListener("mouseleave", endPreview);
  hintBtn.addEventListener("touchstart", startPreview, { passive: false });
  hintBtn.addEventListener("touchend", endPreview, { passive: false });

  // 초기 실행
  initSingerSelect();
  startNewGame("random");
})();
