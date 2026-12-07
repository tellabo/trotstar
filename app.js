(() => {
  const STORAGE_KEY = "trot_puzzle_v3_stats";

  const boardEl = document.getElementById("puzzle-board");
  const singerSelectEl = document.getElementById("singer-select");
  const photoPoolCountEl = document.getElementById("photo-pool-count");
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
        return {
          streak: Number(raw.streak || 0),
          bySinger: raw.bySinger
        };
      }
    } catch {}
    return { streak: 0, bySinger: {} };
  }

  let stats = loadStats();
  function saveStats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  }

  function ensureSingerStat(singerId, singerName, titleBadge) {
    if (!stats.bySinger[singerId]) {
      stats.bySinger[singerId] = {
        name: singerName,
        badge: titleBadge,
        plays: 0,
        wins: 0,
        bestSeconds: null
      };
    } else if (singerName) {
      stats.bySinger[singerId].name = singerName;
      if (titleBadge) stats.bySinger[singerId].badge = titleBadge;
    }
    return stats.bySinger[singerId];
  }

  let currentDiffKey = "easy";
  let currentSortMode = "wins"; // "wins" | "rate"
  let currentItem = null;
  let squaredDataUrl = "";
  let tiles = [];
  let selectedTilePos = null;
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let isSolved = false;
  let roundCountedAsPlay = false; // 현재 판이 이미 1판 도전으로 집계되었는지 여부
  let playedPhotoKeys = [];
  let userUploadedItems = [];

  function getSingerRateText(singerId) {
    const s = stats.bySinger[singerId];
    if (!s || s.plays === 0) return "도전전";
    const rate = ((s.wins / s.plays) * 100).toFixed(1);
    return `${rate}% (${s.wins}/${s.plays})`;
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

  function renderLeaderboard() {
    const rows = TROT_SINGERS.map((singer) => {
      const rec = stats.bySinger[singer.id] || {
        name: singer.name,
        badge: singer.titleBadge,
        plays: 0,
        wins: 0,
        bestSeconds: null
      };
      const rate = rec.plays > 0 ? (rec.wins / rec.plays) * 100 : 0;
      return {
        id: singer.id,
        name: singer.name,
        badge: singer.titleBadge,
        plays: rec.plays,
        wins: rec.wins,
        rate,
        bestSeconds: rec.bestSeconds
      };
    });

    rows.sort((a, b) => {
      if (currentSortMode === "rate") {
        // 도전 기록이 있는 가수를 우선 상단에 배치하되, 동일하면 성공률 -> 성공횟수순
        if (a.plays > 0 && b.plays === 0) return -1;
        if (a.plays === 0 && b.plays > 0) return 1;
        if (Math.abs(b.rate - a.rate) > 0.001) return b.rate - a.rate;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return a.name.localeCompare(b.name, "ko");
      } else {
        // 성공횟수순 -> 성공률순 -> 도전횟수순
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (Math.abs(b.rate - a.rate) > 0.001) return b.rate - a.rate;
        if (b.plays !== a.plays) return b.plays - a.plays;
        return a.name.localeCompare(b.name, "ko");
      }
    });

    leaderboardListEl.innerHTML = "";
    rows.forEach((row, idx) => {
      const rankNum = idx + 1;
      const div = document.createElement("div");
      div.className = `lb-row ${rankNum === 1 && row.wins > 0 ? "top-1" : ""}`;
      div.title = `${row.name} 퍼즐 바로 도전하기`;

      const medal = rankNum === 1 ? "🥇" : rankNum === 2 ? "🥈" : rankNum === 3 ? "🥉" : `${rankNum}`;
      const bestText = row.bestSeconds !== null ? ` · 최고기록 ${formatTime(row.bestSeconds)}` : "";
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
          <span class="lb-wins-sub">${row.wins}승 기록</span>
        </div>
      `;

      div.addEventListener("click", () => {
        singerSelectEl.value = row.id;
        startNewGame({ keepCurrentPhoto: false });
        window.scrollTo({ top: 0, behavior: "smooth" });
        showToast(`${row.name} 퍼즐로 바로 이동했습니다!`);
      });

      leaderboardListEl.appendChild(div);
    });
  }

  function buildPhotoPool(filterSingerId = "random") {
    const pool = [];
    if (filterSingerId === "user-uploaded") {
      return [...userUploadedItems];
    }

    TROT_SINGERS.forEach((singer) => {
      if (filterSingerId !== "random" && singer.id !== filterSingerId) return;

      if (Array.isArray(singer.photos) && singer.photos.length > 0) {
        singer.photos.forEach((p, idx) => {
          const src = typeof p === "string" ? p : p.src;
          const caption = typeof p === "string" ? `베스트 포토 #${idx + 1}` : (p.caption || `베스트 포토 #${idx + 1}`);
          pool.push({
            photoKey: `${singer.id}::${src}`,
            singerId: singer.id,
            singerName: singer.name,
            titleBadge: singer.titleBadge,
            cheerMessage: singer.cheerMessage,
            imageUrl: src,
            caption
          });
        });
      } else {
        [1, 2, 3].forEach((v) => {
          pool.push({
            photoKey: `${singer.id}::fallback-${v}`,
            singerId: singer.id,
            singerName: singer.name,
            titleBadge: singer.titleBadge,
            cheerMessage: singer.cheerMessage,
            imageUrl: buildFallbackCardDataUrl(singer, v),
            caption: `샘플 카드 #${v}`
          });
        });
      }
    });

    if (filterSingerId === "random" && userUploadedItems.length > 0) {
      pool.push(...userUploadedItems);
    }

    return pool;
  }

  function refreshSingerSelect() {
    const prevVal = singerSelectEl.value;
    singerSelectEl.innerHTML = "";

    const totalPool = buildPhotoPool("random");
    photoPoolCountEl.textContent = `가수 ${TROT_SINGERS.length}명 · 사진 ${totalPool.length}장`;

    const allOpt = document.createElement("option");
    allOpt.value = "random";
    allOpt.textContent = `🎲 전체 가수 · 전체 사진 무한 랜덤 (${totalPool.length}장)`;
    singerSelectEl.appendChild(allOpt);

    if (userUploadedItems.length > 0) {
      const myOpt = document.createElement("option");
      myOpt.value = "user-uploaded";
      myOpt.textContent = `📷 내가 불러온 사진만 풀기 (${userUploadedItems.length}장)`;
      singerSelectEl.appendChild(myOpt);
    }

    TROT_SINGERS.forEach((singer) => {
      const rec = stats.bySinger[singer.id];
      const scoreInfo = rec && rec.plays > 0
        ? ` | ${rec.wins}승 · ${((rec.wins / rec.plays) * 100).toFixed(0)}%`
        : "";
      const opt = document.createElement("option");
      opt.value = singer.id;
      opt.textContent = `🎤 ${singer.name}${scoreInfo}`;
      singerSelectEl.appendChild(opt);
    });

    if ([...singerSelectEl.options].some((o) => o.value === prevVal)) {
      singerSelectEl.value = prevVal;
    }
  }

  function pickNextPhotoItem(filterVal) {
    const pool = buildPhotoPool(filterVal);
    if (pool.length === 0) return null;

    let unplayed = pool.filter((item) => !playedPhotoKeys.includes(item.photoKey));
    if (unplayed.length === 0) {
      const lastKey = playedPhotoKeys[playedPhotoKeys.length - 1];
      playedPhotoKeys = [];
      unplayed = pool.length > 1 ? pool.filter((item) => item.photoKey !== lastKey) : pool;
    }

    const chosen = unplayed[Math.floor(Math.random() * unplayed.length)];
    playedPhotoKeys.push(chosen.photoKey);
    return chosen;
  }

  function cropImageToSquare(imageUrl) {
    return new Promise((resolve) => {
      if (imageUrl.startsWith("data:image/svg+xml")) {
        resolve(imageUrl);
        return;
      }

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - size) / 2;
        const sy = img.naturalHeight > img.naturalWidth ? (img.naturalHeight - size) * 0.2 : 0;

        const canvas = document.createElement("canvas");
        canvas.width = 720;
        canvas.height = 720;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 720, 720);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.92));
        } catch {
          resolve(imageUrl);
        }
      };
      img.onerror = () => resolve(imageUrl);
      img.src = imageUrl;
    });
  }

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

  // 새 판을 열 때: 이전 판이 미완료 상태이고 실제로 조각을 움직였으면 '도전 1판(실패/포기)'으로 확정
  function finalizePreviousUnfinishedRoundIfNeeded() {
    if (currentItem && !isSolved && !roundCountedAsPlay && moves > 0) {
      const rec = ensureSingerStat(currentItem.singerId, currentItem.singerName, currentItem.titleBadge);
      rec.plays += 1;
      stats.streak = 0;
      roundCountedAsPlay = true;
      saveStats();
    }
  }

  async function startNewGame({ keepCurrentPhoto = false } = {}) {
    finalizePreviousUnfinishedRoundIfNeeded();

    if (!keepCurrentPhoto || !currentItem) {
      currentItem = pickNextPhotoItem(singerSelectEl.value);
    }
    if (!currentItem) return;

    const diffConfig = DIFFICULTIES[currentDiffKey];
    const gridSize = diffConfig.size;

    singerTagEl.textContent = currentItem.titleBadge;
    singerTitleEl.textContent = currentItem.singerName;
    photoCaptionEl.textContent = currentItem.caption;

    squaredDataUrl = await cropImageToSquare(currentItem.imageUrl);

    tiles = createShuffledTiles(gridSize * gridSize);
    selectedTilePos = null;
    moves = 0;
    isSolved = false;
    roundCountedAsPlay = false;
    clearOverlayEl.classList.add("hidden");

    renderGlobalAndCurrentStats();
    renderLeaderboard();
    renderBoard(false);
    startTimer();
  }

  function renderBoard(showPreview = false) {
    const diffConfig = DIFFICULTIES[currentDiffKey];
    const gridSize = diffConfig.size;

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

      tile.style.backgroundImage = `url("${squaredDataUrl}")`;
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
    clearSummaryEl.textContent = `[${diffLabel}] ${moves}회 · ${formatTime(seconds)} | ${currentItem.singerName} 성적 ${rec.wins}승/${rec.plays}판 (${rateNow}%)`;

    setTimeout(() => {
      clearOverlayEl.classList.remove("hidden");
    }, 250);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2800);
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
      showToast(`${currentItem.singerName} 판이 미완료 도전(1판)으로 기록되고 새 문제가 나옵니다.`);
    } else {
      showToast("새로운 퍼즐 문제를 불러왔습니다!");
    }
    startNewGame({ keepCurrentPhoto: false });
  });

  nextRandomBtn.addEventListener("click", () => {
    startNewGame({ keepCurrentPhoto: false });
  });

  shareBtn.addEventListener("click", async () => {
    const rec = stats.bySinger[currentItem.singerId] || { wins: 1, plays: 1 };
    const rateNow = rec.plays > 0 ? ((rec.wins / rec.plays) * 100).toFixed(1) : "100.0";
    const diffLabel = DIFFICULTIES[currentDiffKey].label;
    const shareText = `[트롯 별빛 퍼즐] 🎤 '${currentItem.singerName}' ${diffLabel} 완성! (${moves}회, ${formatTime(seconds)})
🏅 ${currentItem.singerName} 성적: ${rec.wins}승/${rec.plays}판 (성공률 ${rateNow}%) · 현재 ${stats.streak}연승!
내 기록 도전하기 👉 ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(shareText);
      showToast("랭킹 자랑 문구가 복사되었습니다! 카톡방에 붙여넣기 하세요 😊");
    } catch {
      showToast("복사에 실패했습니다. 화면을 캡처해 공유해 보세요!");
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
      showToast("아직 도전한 가수 기록이 없습니다. 한 판 먼저 완성해 보세요!");
      return;
    }

    const lines = activeEntries.map((s, i) => {
      const r = ((s.wins / s.plays) * 100).toFixed(1);
      return `${i + 1}위 ${s.name}: ${s.wins}승/${s.plays}판 (${r}%)`;
    });

    const text = `[트롯 별빛 퍼즐] 나의 가수별 성적표 TOP ${activeEntries.length}
` + lines.join("
") + `
도전하기 👉 ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("내 가수별 성적표가 복사되었습니다!");
    } catch {
      showToast("복사에 실패했습니다.");
    }
  });

  resetStatsBtn.addEventListener("click", () => {
    if (!confirm("모든 가수별 도전횟수, 성공횟수, 성공률, 연승 기록을 초기화할까요?")) return;
    stats = { streak: 0, bySinger: {} };
    roundCountedAsPlay = false;
    saveStats();
    refreshSingerSelect();
    renderGlobalAndCurrentStats();
    renderLeaderboard();
    showToast("도전 및 랭킹 기록이 초기화되었습니다.");
  });

  localPhotoInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      userUploadedItems.push({
        photoKey: `user::${file.name}-${file.lastModified}-${idx}`,
        singerId: "user-uploaded",
        singerName: cleanName || "내 앨범 가수",
        titleBadge: "내 휴대폰 사진첩",
        cheerMessage: "직접 고르신 소중한 사진 퍼즐을 멋지게 완성하셨습니다! 💖",
        imageUrl: objectUrl,
        caption: `내 사진 #${userUploadedItems.length + 1}`
      });
    });

    refreshSingerSelect();
    singerSelectEl.value = "user-uploaded";
    startNewGame({ keepCurrentPhoto: false });
    showToast(`사진 ${files.length}장을 불러왔습니다! 📸`);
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
