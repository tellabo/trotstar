(() => {
  const STORAGE_KEY = "trot_puzzle_v7_stats";

  const boardEl = document.getElementById("puzzle-board");
  const singerSelectEl = document.getElementById("singer-select");
  const singerQuickChipsEl = document.getElementById("singer-quick-chips");
  const photoSourceStatusEl = document.getElementById("photo-source-status");
  const singerTagEl = document.getElementById("singer-tag");
  const singerTitleEl = document.getElementById("singer-title");
  const photoCaptionEl = document.getElementById("photo-caption");

  const totalPlaysEl = document.getElementById("total-plays-count");
  const totalWinsEl = document.getElementById("total-wins-count");
  const totalRateEl = document.getElementById("total-rate-display");
  const streakCountEl = document.getElementById("streak-count");

  const moveCountEl = document.getElementById("move-count");
  const timerDisplayEl = document.getElementById("timer-display");
  const currentSingerRateEl = document.getElementById("current-singer-rate");

  const clearOverlayEl = document.getElementById("clear-overlay");
  const clearSingerNameEl = document.getElementById("clear-singer-name");
  const clearCheerMsgEl = document.getElementById("clear-cheer-msg");
  const clearSummaryEl = document.getElementById("clear-summary");

  const nextRandomBtn = document.getElementById("next-random-btn");
  const shareBtn = document.getElementById("share-btn");
  const hintBtn = document.getElementById("hint-btn");
  const giveupShuffleBtn = document.getElementById("giveup-shuffle-btn");
  const diffBtns = document.querySelectorAll(".diff-btn");
  const localPhotoInput = document.getElementById("local-photo-input");
  const lbTabs = document.querySelectorAll(".lb-tab");
  const leaderboardListEl = document.getElementById("leaderboard-list");
  const copyRankingBtn = document.getElementById("copy-ranking-btn");
  const resetStatsBtn = document.getElementById("reset-stats-btn");
  const toastEl = document.getElementById("toast");

  const DIFFICULTIES = {
    easy:   { size: 2, showNumbers: true,  label: "초급 (2×2)" },
    normal: { size: 3, showNumbers: true,  label: "중급 (3×3)" },
    hard:   { size: 4, showNumbers: false, label: "상급 (4×4)" },
    master: { size: 5, showNumbers: false, label: "달인 (5×5)" }
  };

  function loadStats() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && raw.bySinger) {
        return { streak: Number(raw.streak || 0), bySinger: raw.bySinger };
      }
    } catch (_) {}
    return { streak: 0, bySinger: {} };
  }

  let stats = loadStats();
  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (_) {}
  }

  function ensureSingerStat(singerId, singerName, titleBadge) {
    if (!stats.bySinger[singerId]) {
      stats.bySinger[singerId] = { name: singerName, badge: titleBadge, plays: 0, wins: 0, bestSeconds: null };
    }
    return stats.bySinger[singerId];
  }

  let currentDiffKey = "easy";
  let currentSortMode = "wins";
  let currentItem = null;
  let currentImageUrl = "";
  let tiles = [];
  let selectedTilePos = null;
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let isSolved = false;
  let roundCountedAsPlay = false;
  let userUploadedItems = [];
  let cardVariantCounter = 1;

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function renderGlobalAndCurrentStats() {
    let totalPlays = 0;
    let totalWins = 0;
    Object.values(stats.bySinger).forEach((s) => {
      totalPlays += Number(s.plays || 0);
      totalWins += Number(s.wins || 0);
    });
    const totalRate = totalPlays > 0 ? ((totalWins / totalPlays) * 100).toFixed(1) : "0.0";

    totalPlaysEl.textContent = `${totalPlays}판`;
    totalWinsEl.textContent = `${totalWins}승`;
    totalRateEl.textContent = `${totalRate}%`;
    streakCountEl.textContent = `${stats.streak}연승`;
    moveCountEl.textContent = `${moves}회`;

    if (currentItem) {
      const s = stats.bySinger[currentItem.singerId];
      if (!s || s.plays === 0) {
        currentSingerRateEl.textContent = "첫 도전";
      } else {
        const r = ((s.wins / s.plays) * 100).toFixed(0);
        currentSingerRateEl.textContent = `${r}% (${s.wins}/${s.plays})`;
      }
    }
  }

  function renderQuickChips() {
    if (!singerQuickChipsEl) return;
    singerQuickChipsEl.innerHTML = "";
    const activeId = singerSelectEl.value;

    TROT_SINGERS.slice(0, 12).forEach((singer) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `singer-chip ${activeId === singer.id ? "active" : ""}`;
      chip.textContent = singer.name;
      chip.addEventListener("click", () => {
        singerSelectEl.value = singer.id;
        startNewGame({ keepCurrentPhoto: false });
      });
      singerQuickChipsEl.appendChild(chip);
    });
  }

  function renderLeaderboard() {
    const rows = TROT_SINGERS.map((singer) => {
      const rec = stats.bySinger[singer.id] || { name: singer.name, badge: singer.titleBadge, plays: 0, wins: 0, bestSeconds: null };
      const rate = rec.plays > 0 ? (rec.wins / rec.plays) * 100 : 0;
      return { id: singer.id, name: singer.name, badge: singer.titleBadge, plays: rec.plays, wins: rec.wins, rate, bestSeconds: rec.bestSeconds };
    });

    rows.sort((a, b) => {
      if (currentSortMode === "rate") {
        if (a.plays > 0 && b.plays === 0) return -1;
        if (a.plays === 0 && b.plays > 0) return 1;
        if (Math.abs(b.rate - a.rate) > 0.001) return b.rate - a.rate;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return a.name.localeCompare(b.name, "ko");
      }
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (Math.abs(b.rate - a.rate) > 0.001) return b.rate - a.rate;
      if (b.plays !== a.plays) return b.plays - a.plays;
      return a.name.localeCompare(b.name, "ko");
    });

    leaderboardListEl.innerHTML = "";
    rows.forEach((row, idx) => {
      const rankNum = idx + 1;
      const div = document.createElement("div");
      div.className = `lb-row ${rankNum === 1 && row.wins > 0 ? "top-1" : ""}`;
      const medal = rankNum === 1 ? "🥇" : rankNum === 2 ? "🥈" : rankNum === 3 ? "🥉" : `${rankNum}`;
      const bestText = row.bestSeconds !== null ? ` · 최고 ${formatTime(row.bestSeconds)}` : "";
      const rateStr = row.plays > 0 ? `${row.rate.toFixed(1)}%` : "0.0%";

      div.innerHTML = `
        <div class="lb-rank">${medal}</div>
        <div class="lb-info">
          <div class="lb-name-line">
            <span class="lb-singer-name">${row.name}</span>
            <span class="lb-badge-mini">${row.badge.split("·")[0].trim()}</span>
          </div>
          <div class="lb-detail">도전 ${row.plays}판 · 성공 ${row.wins}승${bestText}</div>
        </div>
        <div class="lb-score-box">
          <span class="lb-rate-main">${rateStr}</span>
          <span class="lb-wins-sub">${row.wins}승</span>
        </div>
      `;

      div.addEventListener("click", () => {
        singerSelectEl.value = row.id;
        startNewGame({ keepCurrentPhoto: false });
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      leaderboardListEl.appendChild(div);
    });
  }

  function refreshSingerSelect() {
    const prevVal = singerSelectEl.value;
    singerSelectEl.innerHTML = "";

    if (userUploadedItems.length > 0) {
      const myOpt = document.createElement("option");
      myOpt.value = "user-uploaded";
      myOpt.textContent = `📷 내 휴대폰 사진첩 (${userUploadedItems.length}장)`;
      singerSelectEl.appendChild(myOpt);
    }

    TROT_SINGERS.forEach((singer) => {
      const rec = stats.bySinger[singer.id];
      const scoreInfo = rec && rec.plays > 0 ? ` | ${rec.wins}승 · ${((rec.wins / rec.plays) * 100).toFixed(0)}%` : "";
      const opt = document.createElement("option");
      opt.value = singer.id;
      opt.textContent = `🎤 ${singer.name}${scoreInfo}`;
      singerSelectEl.appendChild(opt);
    });

    if (prevVal && [...singerSelectEl.options].some((o) => o.value === prevVal)) {
      singerSelectEl.value = prevVal;
    } else if (singerSelectEl.options.length > 0) {
      singerSelectEl.value = singerSelectEl.options[0].value;
    }
    renderQuickChips();
  }

  function pickSelectedItem(selectedVal) {
    if (selectedVal === "user-uploaded" && userUploadedItems.length > 0) {
      const chosen = userUploadedItems[Math.floor(Math.random() * userUploadedItems.length)];
      photoSourceStatusEl.textContent = "내 사진첩";
      return chosen;
    }

    const singer = TROT_SINGERS.find((s) => s.id === selectedVal) || TROT_SINGERS[0];
    const variant = cardVariantCounter;
    cardVariantCounter = (cardVariantCounter % 3) + 1;
    photoSourceStatusEl.textContent = `${singer.name} 선택`;
    return {
      singerId: singer.id,
      singerName: singer.name,
      titleBadge: singer.titleBadge,
      cheerMessage: singer.cheerMessage,
      imageUrl: buildCardDataUrl(singer, variant),
      caption: `스페셜 카드 #${variant}`
    };
  }

  function startTimer() {
    stopTimer();
    seconds = 0;
    timerDisplayEl.textContent = formatTime(seconds);
    timerId = setInterval(() => {
      seconds += 1;
      timerDisplayEl.textContent = formatTime(seconds);
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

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

  function finalizePreviousUnfinishedRoundIfNeeded() {
    if (currentItem && !isSolved && !roundCountedAsPlay && moves > 0) {
      const rec = ensureSingerStat(currentItem.singerId, currentItem.singerName, currentItem.titleBadge);
      rec.plays += 1;
      stats.streak = 0;
      roundCountedAsPlay = true;
      saveStats();
    }
  }

  function startNewGame({ keepCurrentPhoto = false } = {}) {
    finalizePreviousUnfinishedRoundIfNeeded();

    if (!keepCurrentPhoto || !currentItem) {
      currentItem = pickSelectedItem(singerSelectEl.value);
    }
    if (!currentItem) return;

    const diffConfig = DIFFICULTIES[currentDiffKey];
    const gridSize = diffConfig.size;

    singerTagEl.textContent = currentItem.titleBadge;
    singerTitleEl.textContent = currentItem.singerName;
    photoCaptionEl.textContent = currentItem.caption;
    currentImageUrl = currentItem.imageUrl;

    tiles = createShuffledTiles(gridSize * gridSize);
    selectedTilePos = null;
    moves = 0;
    isSolved = false;
    roundCountedAsPlay = false;
    clearOverlayEl.classList.add("hidden");

    renderQuickChips();
    renderGlobalAndCurrentStats();
    renderLeaderboard();
    renderBoard(false);
    startTimer();
  }

  function renderBoard(showPreview = false) {
    const diffConfig = DIFFICULTIES[currentDiffKey];
    const gridSize = diffConfig.size;

    boardEl.innerHTML = "";
    boardEl.style.gridTemplateColumns = `repeat(${gridSize}, minmax(0, 1fr))`;
    boardEl.style.gridTemplateRows = `repeat(${gridSize}, minmax(0, 1fr))`;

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

      if (diffConfig.showNumbers) {
        const numTag = document.createElement("span");
        numTag.className = "tile-num";
        numTag.textContent = origIdx + 1;
        tile.appendChild(numTag);
      }

      if (!showPreview) {
        tile.addEventListener("click", () => handleTileClick(boardPos));
      }

      boardEl.appendChild(tile);
    });
  }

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

    [tiles[selectedTilePos], tiles[boardPos]] = [tiles[boardPos], tiles[selectedTilePos]];
    selectedTilePos = null;
    moves += 1;
    renderGlobalAndCurrentStats();
    renderBoard(false);

    checkClear();
  }

  function checkClear() {
    const completed = tiles.every((origIdx, boardPos) => origIdx === boardPos);
    if (!completed || isSolved) return;

    isSolved = true;
    roundCountedAsPlay = true;
    stopTimer();

    const rec = ensureSingerStat(currentItem.singerId, currentItem.singerName, currentItem.titleBadge);
    rec.plays += 1;
    rec.wins += 1;
    if (rec.bestSeconds === null || seconds < rec.bestSeconds) {
      rec.bestSeconds = seconds;
    }
    stats.streak += 1;
    saveStats();

    refreshSingerSelect();
    renderGlobalAndCurrentStats();
    renderLeaderboard();

    const diffLabel = DIFFICULTIES[currentDiffKey].label;
    const rateNow = ((rec.wins / rec.plays) * 100).toFixed(1);
    clearSingerNameEl.textContent = `🎉 ${currentItem.singerName} 완성!`;
    clearCheerMsgEl.textContent = `"${currentItem.cheerMessage}"`;
    clearSummaryEl.textContent = `[${diffLabel}] ${moves}회 · ${formatTime(seconds)} | ${rec.wins}승/${rec.plays}판 (${rateNow}%)`;

    clearOverlayEl.classList.remove("hidden");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2600);
  }

  singerSelectEl.addEventListener("change", () => {
    startNewGame({ keepCurrentPhoto: false });
  });

  diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      diffBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentDiffKey = btn.dataset.diff;
      startNewGame({ keepCurrentPhoto: true });
    });
  });

  giveupShuffleBtn.addEventListener("click", () => {
    if (!isSolved && moves > 0 && !roundCountedAsPlay && currentItem) {
      showToast(`${currentItem.singerName} 판이 미완료 도전(1판)으로 기록됩니다.`);
    }
    startNewGame({ keepCurrentPhoto: true });
  });

  nextRandomBtn.addEventListener("click", () => {
    startNewGame({ keepCurrentPhoto: true });
  });

  shareBtn.addEventListener("click", async () => {
    const rec = stats.bySinger[currentItem.singerId] || { wins: 1, plays: 1 };
    const rateNow = rec.plays > 0 ? ((rec.wins / rec.plays) * 100).toFixed(1) : "100.0";
    const diffLabel = DIFFICULTIES[currentDiffKey].label;
    const lines = [
      `[트롯 별빛 퍼즐] '${currentItem.singerName}' ${diffLabel} 완성! (${moves}회, ${formatTime(seconds)})`,
      `성적: ${rec.wins}승/${rec.plays}판 (성공률 ${rateNow}%) · ${stats.streak}연승`,
      window.location.href
    ];
    try {
      await navigator.clipboard.writeText(lines.join("
"));
      showToast("랭킹 문구가 복사되었습니다!");
    } catch (_) {
      showToast("복사를 지원하지 않는 환경입니다.");
    }
  });

  lbTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      lbTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentSortMode = tab.dataset.sort;
      renderLeaderboard();
    });
  });

  copyRankingBtn.addEventListener("click", async () => {
    const activeEntries = Object.values(stats.bySinger)
      .filter((s) => s.plays > 0)
      .sort((a, b) => b.wins - a.wins || (b.wins / b.plays) - (a.wins / a.plays))
      .slice(0, 5);

    if (activeEntries.length === 0) {
      showToast("아직 도전 기록이 없습니다.");
      return;
    }

    const body = activeEntries.map((s, i) => {
      const r = ((s.wins / s.plays) * 100).toFixed(1);
      return `${i + 1}위 ${s.name}: ${s.wins}승/${s.plays}판 (${r}%)`;
    }).join("
");

    try {
      await navigator.clipboard.writeText(`[트롯 별빛 퍼즐] 성적표 TOP ${activeEntries.length}
${body}
${window.location.href}`);
      showToast("성적표가 복사되었습니다!");
    } catch (_) {
      showToast("복사에 실패했습니다.");
    }
  });

  resetStatsBtn.addEventListener("click", () => {
    stats = { streak: 0, bySinger: {} };
    roundCountedAsPlay = false;
    saveStats();
    refreshSingerSelect();
    renderGlobalAndCurrentStats();
    renderLeaderboard();
    showToast("기록이 초기화되었습니다.");
  });

  localPhotoInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      userUploadedItems.push({
        singerId: "user-uploaded",
        singerName: cleanName || `내 사진 ${idx + 1}`,
        titleBadge: "내 휴대폰 사진첩",
        cheerMessage: "직접 고르신 사진 퍼즐을 완성하셨습니다! 💖",
        imageUrl: objectUrl,
        caption: `내 사진 #${userUploadedItems.length + 1}`
      });
    });

    refreshSingerSelect();
    singerSelectEl.value = "user-uploaded";
    startNewGame({ keepCurrentPhoto: false });
    showToast(`사진 ${files.length}장을 불러왔습니다!`);
  });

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

  refreshSingerSelect();
  startNewGame({ keepCurrentPhoto: false });
})();
