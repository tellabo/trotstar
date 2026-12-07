(() => {
  const STORAGE_KEY = "trot_puzzle_v4_stats";

  const boardEl = document.getElementById("puzzle-board");
  const singerSelectEl = document.getElementById("singer-select");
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
    } catch {}
    return { streak: 0, bySinger: {} };
  }

  let stats = loadStats();
  function saveStats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  }

  function ensureSingerStat(singerId, singerName, titleBadge) {
    if (!stats.bySinger[singerId]) {
      stats.bySinger[singerId] = { name: singerName, badge: titleBadge, plays: 0, wins: 0, bestSeconds: null };
    } else if (singerName) {
      stats.bySinger[singerId].name = singerName;
      if (titleBadge) stats.bySinger[singerId].badge = titleBadge;
    }
    return stats.bySinger[singerId];
  }

  let currentDiffKey = "easy";
  let currentSortMode = "wins";
  let currentItem = null;
  let squaredDataUrl = "";
  let tiles = [];
  let selectedTilePos = null;
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let isSolved = false;
  let roundCountedAsPlay = false;
  let playedPhotoKeys = [];
  let userUploadedItems = [];
  const remotePhotoCache = new Map(); // singerId -> Array<{ src, caption }>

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
        showToast(`${row.name} 퍼즐로 이동했습니다!`);
      });

      leaderboardListEl.appendChild(div);
    });
  }

  function refreshSingerSelect() {
    const prevVal = singerSelectEl.value;
    singerSelectEl.innerHTML = "";

    const allOpt = document.createElement("option");
    allOpt.value = "random";
    allOpt.textContent = "🎲 전체 가수 랜덤 출제 (실시간 검색 + 28인)";
    singerSelectEl.appendChild(allOpt);

    if (userUploadedItems.length > 0) {
      const myOpt = document.createElement("option");
      myOpt.value = "user-uploaded";
      myOpt.textContent = `📷 내 휴대폰 사진만 풀기 (${userUploadedItems.length}장)`;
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

    if ([...singerSelectEl.options].some((o) => o.value === prevVal)) {
      singerSelectEl.value = prevVal;
    }
  }

  // Wikimedia Commons 이미지 검색 API로 가수 관련 이미지 후보 수집
  async function fetchWikimediaPhotos(singer) {
    const keywords = [singer.name, singer.query].filter(Boolean);
    const results = [];

    for (const kw of keywords) {
      try {
        const url =
          "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*" +
          "&generator=search&gsrnamespace=6&gsrlimit=12" +
          "&gsrsearch=" + encodeURIComponent(kw) +
          "&prop=imageinfo&iiprop=url|mime&iiurlwidth=720";

        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];

        pages.forEach((p, idx) => {
          const info = p.imageinfo?.[0];
          const mime = info?.mime || "";
          const imgUrl = info?.thumburl || info?.url || "";
          if (imgUrl && /^image\/(jpeg|jpg|png|webp)$/i.test(mime)) {
            if (!results.some((r) => r.src === imgUrl)) {
              results.push({
                src: imgUrl,
                caption: `공용 사진 #${results.length + 1}`
              });
            }
          }
        });
      } catch {
        // 네트워크 실패 시 다음 키워드 또는 폴백으로 진행
      }
      if (results.length >= 6) break;
    }

    return results.slice(0, 8);
  }

  async function getPhotosForSinger(singer) {
    // 1. singers.js에 직접 넣은 사진 우선
    if (Array.isArray(singer.photos) && singer.photos.length > 0) {
      return singer.photos.map((p, i) => ({
        src: typeof p === "string" ? p : p.src,
        caption: typeof p === "string" ? `등록 사진 #${i + 1}` : (p.caption || `등록 사진 #${i + 1}`)
      }));
    }

    // 2. 캐시 확인
    if (remotePhotoCache.has(singer.id)) {
      const cached = remotePhotoCache.get(singer.id);
      if (cached.length > 0) return cached;
    }

    // 3. 실시간 공용 이미지 검색 조회
    photoSourceStatusEl.textContent = `${singer.name} 사진 검색중...`;
    const fetched = await fetchWikimediaPhotos(singer);
    remotePhotoCache.set(singer.id, fetched);

    if (fetched.length > 0) {
      photoSourceStatusEl.textContent = `웹 검색 ${fetched.length}장 확보`;
      return fetched;
    }

    // 4. 검색 결과가 없을 경우 자체 포토카드 폴백
    photoSourceStatusEl.textContent = "스페셜 포토카드";
    return [1, 2, 3].map((v) => ({
      src: buildFallbackCardDataUrl(singer, v),
      caption: `스페셜 포토 #${v}`
    }));
  }

  async function pickNextPhotoItem(filterVal) {
    if (filterVal === "user-uploaded" && userUploadedItems.length > 0) {
      const pool = [...userUploadedItems];
      const unplayed = pool.filter((i) => !playedPhotoKeys.includes(i.photoKey));
      const candidates = unplayed.length > 0 ? unplayed : pool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      playedPhotoKeys.push(chosen.photoKey);
      return chosen;
    }

    let targetSinger = null;
    if (filterVal === "random") {
      targetSinger = TROT_SINGERS[Math.floor(Math.random() * TROT_SINGERS.length)];
    } else {
      targetSinger = TROT_SINGERS.find((s) => s.id === filterVal) || TROT_SINGERS[0];
    }

    const photos = await getPhotosForSinger(targetSinger);
    const pool = photos.map((ph, idx) => ({
      photoKey: `${targetSinger.id}::${ph.src}::${idx}`,
      singerId: targetSinger.id,
      singerName: targetSinger.name,
      titleBadge: targetSinger.titleBadge,
      cheerMessage: targetSinger.cheerMessage,
      imageUrl: ph.src,
      caption: ph.caption
    }));

    const unplayed = pool.filter((item) => !playedPhotoKeys.includes(item.photoKey));
    const candidates = unplayed.length > 0 ? unplayed : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    playedPhotoKeys.push(chosen.photoKey);
    return chosen;
  }

  // 실제 이미지 로드 가능 여부를 검증하고 1:1 정사각형으로 크롭 (실패 시 자체 카드로 안전 전환)
  function loadAndCropSquare(item) {
    return new Promise((resolve) => {
      if (item.imageUrl.startsWith("data:image/svg+xml")) {
        resolve({ dataUrl: item.imageUrl, caption: item.caption });
        return;
      }

      const img = new Image();
      img.crossOrigin = "anonymous";
      const timeout = setTimeout(() => {
        img.src = "";
        const fallbackSinger = TROT_SINGERS.find((s) => s.id === item.singerId) || TROT_SINGERS[0];
        resolve({ dataUrl: buildFallbackCardDataUrl(fallbackSinger, 1), caption: "스페셜 포토카드" });
      }, 5000);

      img.onload = () => {
        clearTimeout(timeout);
        if (!img.naturalWidth || !img.naturalHeight) {
          const fallbackSinger = TROT_SINGERS.find((s) => s.id === item.singerId) || TROT_SINGERS[0];
          resolve({ dataUrl: buildFallbackCardDataUrl(fallbackSinger, 1), caption: "스페셜 포토카드" });
          return;
        }
        const size = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - size) / 2;
        const sy = img.naturalHeight > img.naturalWidth ? (img.naturalHeight - size) * 0.2 : 0;

        const canvas = document.createElement("canvas");
        canvas.width = 720;
        canvas.height = 720;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 720, 720);
        try {
          resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.9), caption: item.caption });
        } catch {
          resolve({ dataUrl: item.imageUrl, caption: item.caption });
        }
      };

      img.onerror = () => {
        clearTimeout(timeout);
        const fallbackSinger = TROT_SINGERS.find((s) => s.id === item.singerId) || TROT_SINGERS[0];
        resolve({ dataUrl: buildFallbackCardDataUrl(fallbackSinger, 2), caption: "스페셜 포토카드" });
      };

      img.src = item.imageUrl;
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
      currentItem = await pickNextPhotoItem(singerSelectEl.value);
    }
    if (!currentItem) return;

    const diffConfig = DIFFICULTIES[currentDiffKey];
    const gridSize = diffConfig.size;

    singerTagEl.textContent = currentItem.titleBadge;
    singerTitleEl.textContent = currentItem.singerName;
    photoCaptionEl.textContent = "사진 불러오는 중...";

    const cropped = await loadAndCropSquare(currentItem);
    squaredDataUrl = cropped.dataUrl;
    photoCaptionEl.textContent = cropped.caption;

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
