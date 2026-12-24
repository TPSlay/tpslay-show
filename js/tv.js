/**
 * TPSLAY 2026 — Логика экрана телевизора (TV Stage Controller)
 * Управляется с телефонов ведущих через TPSSync + резервно с клавиатуры / тача ТВ.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ================= СОСТОЯНИЕ ЭКРАНА =================
  const tvSessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const state = {
    sessionId: tvSessionId,
    nomIndex: 0,
    scene: "lobby", // 'lobby' | 'intro' | 'nominee' | 'lineup' | 'winner' | 'finale'
    nomineeIndex: 0,
    momentIndex: 0,
    suspense: false,
    showLineupResults: false,
    resultsByNom: typeof TPSResults !== "undefined" ? TPSResults.getEmbeddedResults() : {}, // { [nomId]: { [nomineeId]: { votes, percent, percentNum } } }
    winnerIndex: null,
    videoPlaying: false,
    videoMuted: false,
    videoEnded: false,
    videoTime: 0,
    videoDuration: 0,
    sfxEnabled: true,
    announcedWinners: {}, // { [nominationId]: nomineeIndex }
    rev: 0
  };

  let roomId = loadOrCreateRoomId();
  let syncSession = null;
  let suspenseTimer = null;
  let spotlightIdx = 0;
  let nomineeTransitionTimer = null;
  let nomineeTransitionNonce = 0;

  // ================= DOM ЭЛЕМЕНТЫ =================
  const scenes = {
    lobby: document.getElementById("scene-lobby"),
    intro: document.getElementById("scene-intro"),
    nominee: document.getElementById("scene-nominee"),
    lineup: document.getElementById("scene-lineup"),
    winner: document.getElementById("scene-winner"),
    finale: document.getElementById("scene-finale")
  };

  const tvNomPill = document.getElementById("tv-nom-pill");
  const tvNomPillIndex = document.getElementById("tv-nom-pill-index");
  const tvNomPillTitle = document.getElementById("tv-nom-pill-title");
  const stageWipe = document.getElementById("stage-wipe");
  const winnerFlash = document.getElementById("winner-flash");
  const suspenseSweep = document.getElementById("suspense-sweep");

  // Лобби и QR
  const lobbyBrandTitle = document.getElementById("lobby-brand-title");
  const lobbyQrBox = document.getElementById("lobby-qr-box");
  const lobbyRoomCode = document.getElementById("lobby-room-code");
  const lobbyRemoteCount = document.getElementById("lobby-remote-count");
  const lobbyRemoteStatus = document.getElementById("lobby-remote-status");
  const lobbyPreloadPill = document.getElementById("lobby-preload-pill");
  const lobbyPreloadStatus = document.getElementById("lobby-preload-status");
  const preloaderOverlay = document.getElementById("preloader-overlay");
  const preloadCounts = document.getElementById("preload-counts");
  const preloadPercent = document.getElementById("preload-percent");
  const preloadBarFill = document.getElementById("preload-bar-fill");
  const preloadCurrentFile = document.getElementById("preload-current-file");
  const btnSkipPreload = document.getElementById("btn-skip-preload");
  const lobbyLocalHint = document.getElementById("lobby-local-hint");
  const lobbyRemoteLink = document.getElementById("lobby-remote-link");
  const btnUnlockStage = document.getElementById("btn-unlock-stage");
  const btnLobbyStartLocal = document.getElementById("btn-lobby-start-local");
  const btnNewRoom = document.getElementById("btn-new-room");

  // QR-модалка (по кнопке Q или QR с пульта)
  const tvQrModal = document.getElementById("tv-qr-modal");
  const modalQrBox = document.getElementById("modal-qr-box");
  const modalRoomCode = document.getElementById("modal-room-code");
  const btnCloseQrModal = document.getElementById("btn-close-qr-modal");

  // Сцена Заставка
  const introNumberBadge = document.getElementById("intro-number-badge");
  const introIconWrap = document.getElementById("intro-icon-wrap");
  const introBadgeText = document.getElementById("intro-badge-text");
  const introTitle = document.getElementById("intro-title");
  const introDesc = document.getElementById("intro-desc");

  // Сцена Номинант + Видео
  const nomineeShowcaseGrid = document.getElementById("nominee-showcase-grid");
  const nomineeMediaStage = document.getElementById("nominee-media-stage");
  const nomineeStepCounter = document.getElementById("nominee-step-counter");
  const nomineeMomentPill = document.getElementById("nominee-moment-pill");
  const nomineePortraitImg = document.getElementById("nominee-portrait-img");
  const nomineeName = document.getElementById("nominee-name");
  const nomineeTagline = document.getElementById("nominee-tagline");

  const mediaVideoWrap = document.getElementById("media-video-wrap");
  const videoAmbientCanvas = document.getElementById("video-ambient-canvas");
  const ambientCtx = videoAmbientCanvas ? videoAmbientCanvas.getContext("2d") : null;
  const nomineeVideo = document.getElementById("nominee-video");
  const videoLoadingOverlay = document.getElementById("video-loading-overlay");
  const videoUnmutePrompt = document.getElementById("video-unmute-prompt");
  const videoEndedBadge = document.getElementById("video-ended-badge");
  const mediaMomentTitle = document.getElementById("media-moment-title");
  const mediaMomentSub = document.getElementById("media-moment-sub");
  const mediaTimeText = document.getElementById("media-time-text");
  const mediaProgressFill = document.getElementById("media-progress-fill");

  const mediaImageWrap = document.getElementById("media-image-wrap");
  const mediaAmbientImg = document.getElementById("media-ambient-img");
  const mediaMomentImg = document.getElementById("media-moment-img");
  const mediaImgTitle = document.getElementById("media-img-title");
  const mediaImgSub = document.getElementById("media-img-sub");

  const mediaFallbackWrap = document.getElementById("media-fallback-wrap");
  const mediaFallbackImg = document.getElementById("media-fallback-img");
  const mediaFallbackName = document.getElementById("media-fallback-name");
  const mediaFallbackQuote = document.getElementById("media-fallback-quote");

  // Сцена 4 портрета
  const lineupNomTitle = document.getElementById("lineup-nom-title");
  const lineupGrid = document.getElementById("lineup-grid");
  const lineupSuspenseBanner = document.getElementById("lineup-suspense-banner");

  // Сцена Победитель
  const winnerNomTitle = document.getElementById("winner-nom-title");
  const winnerPortraitImg = document.getElementById("winner-portrait-img");
  const winnerName = document.getElementById("winner-name");
  const winnerTagline = document.getElementById("winner-tagline");
  const winnerResultBox = document.getElementById("winner-result-box");
  const winnerResultPercent = document.getElementById("winner-result-percent");
  const winnerResultFill = document.getElementById("winner-result-fill");
  const winnerResultVotes = document.getElementById("winner-result-votes");

  // Сцена Финал
  const finaleWinnersGrid = document.getElementById("finale-winners-grid");

  // ================= УТИЛИТЫ =================
  function loadOrCreateRoomId() {
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get("room");
    if (urlRoom) {
      const clean = TPSSync.sanitizeRoom(urlRoom);
      localStorage.setItem(SHOW_CONFIG.ROOM_STORAGE_KEY, clean);
      return clean;
    }
    const saved = localStorage.getItem(SHOW_CONFIG.ROOM_STORAGE_KEY);
    if (saved) return TPSSync.sanitizeRoom(saved);
    const fresh = TPSSync.generateRoomCode();
    localStorage.setItem(SHOW_CONFIG.ROOM_STORAGE_KEY, fresh);
    return fresh;
  }

  function getCurrentNomination() {
    return SHOW_NOMINATIONS[state.nomIndex] || SHOW_NOMINATIONS[0];
  }

  function getCurrentNominee() {
    const nom = getCurrentNomination();
    return nom.nominees[state.nomineeIndex] || nom.nominees[0];
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function getRemoteUrl() {
    return new URL(`remote.html?room=${encodeURIComponent(roomId)}`, window.location.href).href;
  }

  function renderQrInto(el) {
    if (!el || typeof window.qrcode !== "function") return;
    const url = getRemoteUrl();
    const qr = window.qrcode(0, "M");
    qr.addData(url);
    qr.make();
    el.innerHTML = qr.createSvgTag({ scalable: true, margin: 2 });
  }

  function updateQrDisplays() {
    lobbyRoomCode.textContent = roomId;
    modalRoomCode.textContent = roomId;
    renderQrInto(lobbyQrBox);
    renderQrInto(modalQrBox);

    const remoteHref = getRemoteUrl();
    lobbyRemoteLink.href = remoteHref;
    const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname) || window.location.protocol === "file:";
    lobbyLocalHint.classList.toggle("hidden", !isLocal);
  }

  function triggerStageWipe() {
    if (!stageWipe) return;
    stageWipe.classList.remove("is-wiping");
    void stageWipe.offsetWidth;
    stageWipe.classList.add("is-wiping");
  }

  let ambientRaf = null;
  let lastAmbientDraw = 0;

  function drawAmbientFrame() {
    if (!ambientCtx || !videoAmbientCanvas || nomineeVideo.readyState < 2) return;
    const vw = nomineeVideo.videoWidth;
    const vh = nomineeVideo.videoHeight;
    if (!vw || !vh) return;
    const cw = videoAmbientCanvas.width;
    const ch = videoAmbientCanvas.height;
    const scale = Math.max(cw / vw, ch / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;
    try {
      ambientCtx.drawImage(nomineeVideo, dx, dy, dw, dh);
    } catch {}
  }

  function startAmbientLoop() {
    stopAmbientLoop();
    const tick = (ts) => {
      if (nomineeVideo.paused || nomineeVideo.ended) {
        ambientRaf = null;
        return;
      }
      if (ts - lastAmbientDraw >= 160) {
        lastAmbientDraw = ts;
        drawAmbientFrame();
      }
      ambientRaf = requestAnimationFrame(tick);
    };
    ambientRaf = requestAnimationFrame(tick);
  }

  function stopAmbientLoop() {
    if (ambientRaf !== null) {
      cancelAnimationFrame(ambientRaf);
      ambientRaf = null;
    }
  }

  function clearAmbientCanvas() {
    stopAmbientLoop();
    if (ambientCtx && videoAmbientCanvas) {
      ambientCtx.clearRect(0, 0, videoAmbientCanvas.width, videoAmbientCanvas.height);
    }
  }

  function applyVideoAspectFraming() {
    const vw = nomineeVideo.videoWidth;
    const vh = nomineeVideo.videoHeight;
    if (!vw || !vh) return;
    nomineeVideo.style.aspectRatio = `${vw} / ${vh}`;
    const ratio = vw / vh;
    let mode = "portrait";
    if (ratio >= 1.42) mode = "wide";
    else if (ratio > 1.15) mode = "standard";
    else if (ratio >= 0.88) mode = "square";
    nomineeVideo.dataset.aspect = mode;
  }

  let waitingSpinnerTimer = null;

  function showVideoLoadingSoon() {
    clearTimeout(waitingSpinnerTimer);
    waitingSpinnerTimer = setTimeout(() => {
      if (!nomineeVideo.paused && nomineeVideo.readyState < 3) {
        videoLoadingOverlay.classList.remove("hidden");
      }
    }, 800);
  }

  function hideVideoLoading() {
    clearTimeout(waitingSpinnerTimer);
    videoLoadingOverlay.classList.add("hidden");
  }

  function stopVideoPlayback() {
    clearAmbientCanvas();
    hideVideoLoading();
    TPSFX.setVideoPlaying(false);
    nomineeVideo.pause();
    nomineeVideo.removeAttribute("src");
    nomineeVideo.removeAttribute("data-aspect");
    nomineeVideo.style.aspectRatio = "";
    nomineeVideo.classList.remove("is-circle");
    nomineeVideo.load();
    state.videoPlaying = false;
    state.videoEnded = false;
    state.videoTime = 0;
    state.videoDuration = 0;
    videoLoadingOverlay.classList.add("hidden");
    videoUnmutePrompt.classList.add("hidden");
    videoEndedBadge.classList.add("hidden");
    mediaProgressFill.style.width = "0%";
    mediaTimeText.textContent = "00:00 / 00:00";
  }

  function stopSuspenseVisuals() {
    state.suspense = false;
    TPSAudio.stopSuspense();
    suspenseSweep.classList.add("hidden");
    lineupSuspenseBanner.classList.remove("is-suspense");
    if (suspenseTimer) {
      clearInterval(suspenseTimer);
      suspenseTimer = null;
    }
    lineupGrid.querySelectorAll(".lineup-card").forEach((c) => c.classList.remove("is-spotlight"));
  }

  function startSuspenseVisuals() {
    if (state.scene !== "lineup") return;
    state.suspense = true;
    suspenseSweep.classList.remove("hidden");
    lineupSuspenseBanner.classList.add("is-suspense");
    clearInterval(suspenseTimer);
    const cards = Array.from(lineupGrid.querySelectorAll(".lineup-card"));
    suspenseTimer = setInterval(() => {
      cards.forEach((c) => c.classList.remove("is-spotlight"));
      if (cards.length > 0) {
        cards[spotlightIdx % cards.length].classList.add("is-spotlight");
        spotlightIdx++;
      }
    }, 240);
  }

  function fireWinnerConfetti() {
    if (typeof window.confetti !== "function") return;
    const colors = ["#E21A1A", "#FFFFFF", "#ff4d4d", "#141418"];
    window.confetti({
      particleCount: 115,
      spread: 85,
      origin: { y: 0.58 },
      colors
    });
    setTimeout(() => {
      window.confetti({
        particleCount: 70,
        angle: 60,
        spread: 60,
        origin: { x: 0.12, y: 0.65 },
        colors
      });
      window.confetti({
        particleCount: 70,
        angle: 120,
        spread: 60,
        origin: { x: 0.88, y: 0.65 },
        colors
      });
    }, 260);
  }

  function switchActiveScene(targetScene) {
    Object.entries(scenes).forEach(([key, el]) => {
      el.classList.toggle("active", key === targetScene);
    });
    // 21st.dev Shader Lines активны на заставке, финале и объявлении победителя
    if (targetScene === "intro") {
      TPSFX.setStageLines(true, 0.78);
    } else if (targetScene === "winner" || targetScene === "finale") {
      TPSFX.setStageLines(true, 0.92);
    } else {
      TPSFX.setStageLines(false);
    }
  }

  // ================= РЕНДЕР СЦЕН =================
  function renderScene({ playSound = true, wipe = true } = {}) {
    clearTimeout(nomineeTransitionTimer);
    nomineeTransitionNonce++;
    nomineeShowcaseGrid.classList.remove("is-exiting", "is-entering");

    const nom = getCurrentNomination();
    const showHeaderPill = state.scene !== "lobby" && state.scene !== "finale";
    tvNomPill.classList.toggle("hidden", !showHeaderPill);
    tvNomPillIndex.textContent = String(state.nomIndex + 1).padStart(2, "0");
    tvNomPillTitle.textContent = nom.title;

    if (state.scene !== "nominee") {
      stopVideoPlayback();
    }
    if (state.scene !== "lineup") {
      stopSuspenseVisuals();
    }

    if (wipe && state.scene !== "lobby") {
      triggerStageWipe();
    }

    switchActiveScene(state.scene);

    if (state.scene === "intro") {
      renderIntroScene(nom, playSound);
    } else if (state.scene === "nominee") {
      applyNomineeContent(nom, playSound);
      triggerNomineeEnterAnimation();
    } else if (state.scene === "lineup") {
      renderLineupScene(nom, playSound);
    } else if (state.scene === "winner") {
      renderWinnerScene(nom, playSound);
    } else if (state.scene === "finale") {
      renderFinaleScene();
    }

    publishState(true);
  }

  function renderIntroScene(nom, playSound) {
    introNumberBadge.textContent = `НОМИНАЦИЯ #${state.nomIndex + 1}`;
    introIconWrap.innerHTML = renderShowIcon(nom.icon);
    introBadgeText.textContent = nom.badge;
    introDesc.textContent = nom.description;
    TPSFX.scrambleText(introTitle, nom.title.toUpperCase(), 620);

    if (playSound) TPSAudio.playIntroSting();
  }

  function triggerNomineeEnterAnimation() {
    nomineeShowcaseGrid.classList.remove("is-exiting", "is-entering");
    void nomineeShowcaseGrid.offsetWidth;
    nomineeShowcaseGrid.classList.add("is-entering");
  }

  function transitionToNominee(nom, playSound = true) {
    const myNonce = ++nomineeTransitionNonce;
    clearTimeout(nomineeTransitionTimer);
    stopVideoPlayback();
    triggerStageWipe();

    nomineeShowcaseGrid.classList.remove("is-entering");
    nomineeShowcaseGrid.classList.add("is-exiting");

    nomineeTransitionTimer = setTimeout(() => {
      if (myNonce !== nomineeTransitionNonce) return;
      applyNomineeContent(nom, playSound);
      triggerNomineeEnterAnimation();
      publishState(true);
    }, 240);
  }

  function triggerMediaSwapAnimation() {
    nomineeMediaStage.classList.remove("is-media-swapping");
    void nomineeMediaStage.offsetWidth;
    nomineeMediaStage.classList.add("is-media-swapping");
  }

  function applyNomineeContent(nom, playSound) {
    const nominee = getCurrentNominee();
    const moments = getNomineeMoments(nominee);
    if (state.momentIndex >= moments.length) state.momentIndex = 0;

    nomineeStepCounter.textContent = `${String(state.nomineeIndex + 1).padStart(2, "0")} / ${String(nom.nominees.length).padStart(2, "0")}`;
    TPSFX.scrambleText(nomineeName, nominee.name, 460);
    nomineeTagline.textContent = nominee.tagline;
    applySmartImage(nomineePortraitImg, nominee.photo, nominee.name);

    if (moments.length > 0) {
      nomineeMomentPill.classList.remove("hidden");
      nomineeMomentPill.textContent = `Момент ${state.momentIndex + 1} из ${moments.length}`;
    } else {
      nomineeMomentPill.classList.add("hidden");
    }

    if (playSound) TPSAudio.playNomineeSwitch();

    const activeMoment = moments[state.momentIndex];
    stopVideoPlayback();

    mediaVideoWrap.classList.add("hidden");
    mediaImageWrap.classList.add("hidden");
    mediaFallbackWrap.classList.add("hidden");

    if (!activeMoment) {
      mediaFallbackWrap.classList.remove("hidden");
      applySmartImage(mediaFallbackImg, nominee.photo, nominee.name);
      mediaFallbackName.textContent = nominee.name;
      mediaFallbackQuote.textContent = `«${nominee.tagline}»`;
      return;
    }

    if (activeMoment.type === "image") {
      mediaImageWrap.classList.remove("hidden");
      const meta = {
        title: activeMoment.title,
        author: nominee.name,
        caption: activeMoment.caption
      };
      applySmartImage(mediaAmbientImg, activeMoment.src, nominee.name, meta);
      applySmartImage(mediaMomentImg, activeMoment.src, nominee.name, meta);
      mediaImgTitle.textContent = activeMoment.title || nominee.name;
      mediaImgSub.textContent = activeMoment.caption || nom.title;
      return;
    }

    mediaVideoWrap.classList.remove("hidden");
    mediaMomentTitle.textContent = activeMoment.title || nominee.name;
    mediaMomentSub.textContent = activeMoment.caption || nom.title;
    loadAndPlayVideo(activeMoment.src, activeMoment);
  }

  function loadAndPlayVideo(src, moment = null) {
    const cachedSrc = getCachedMediaUrl(src);
    const isBlob = cachedSrc !== src && String(cachedSrc).startsWith("blob:");

    if (isBlob) {
      videoLoadingOverlay.classList.add("hidden");
    } else {
      videoLoadingOverlay.classList.remove("hidden");
    }
    videoEndedBadge.classList.add("hidden");
    videoUnmutePrompt.classList.add("hidden");
    state.videoEnded = false;
    nomineeVideo.dataset.fallbackTried = "0";
    nomineeVideo.removeAttribute("data-aspect");
    nomineeVideo.style.aspectRatio = "";
    nomineeVideo.classList.toggle("is-circle", Boolean(moment && moment.circle));
    nomineeVideo.muted = state.videoMuted;

    nomineeVideo.onerror = () => {
      if (isBlob && nomineeVideo.dataset.fallbackTried === "0") {
        nomineeVideo.dataset.fallbackTried = "1";
        nomineeVideo.src = src;
        nomineeVideo.load();
        attemptPlayVideo();
        return;
      }
      if (nomineeVideo.dataset.fallbackTried !== "2") {
        const fb = getFallbackAssetUrl(src);
        if (fb) {
          nomineeVideo.dataset.fallbackTried = "2";
          nomineeVideo.src = fb;
          nomineeVideo.load();
          attemptPlayVideo();
          return;
        }
      }
      videoLoadingOverlay.classList.add("hidden");
    };

    nomineeVideo.src = cachedSrc;
    nomineeVideo.load();
    attemptPlayVideo();
  }

  async function attemptPlayVideo() {
    try {
      nomineeVideo.muted = state.videoMuted;
      await nomineeVideo.play();
      state.videoPlaying = true;
      TPSFX.setVideoPlaying(true);
      videoUnmutePrompt.classList.add("hidden");
      publishState(false);
    } catch {
      try {
        nomineeVideo.muted = true;
        state.videoMuted = true;
        await nomineeVideo.play();
        state.videoPlaying = true;
        TPSFX.setVideoPlaying(true);
        videoUnmutePrompt.classList.remove("hidden");
        publishState(false);
      } catch {
        state.videoPlaying = false;
        videoLoadingOverlay.classList.add("hidden");
        publishState(false);
      }
    }
  }

  function renderLineupScene(nom, playSound) {
    lineupNomTitle.textContent = nom.title;
    lineupGrid.innerHTML = "";
    const nomResults = state.resultsByNom[nom.id] || {};
    const pctValues = Object.values(nomResults).map((r) => Number(r?.percentNum) || 0);
    const maxPct = pctValues.length ? Math.max(...pctValues) : 0;

    nom.nominees.forEach((n, idx) => {
      const res = nomResults[n.id];
      const isLeader = state.showLineupResults && res && maxPct > 0 && res.percentNum === maxPct;

      const card = document.createElement("div");
      card.className = "lineup-card";
      if (isLeader) card.classList.add("is-result-leader");
      card.style.animationDelay = `${idx * 105}ms`;

      const img = document.createElement("img");
      img.className = "lineup-card-img";
      img.alt = n.name;
      applySmartImage(img, n.photo, n.name);

      const scrim = document.createElement("div");
      scrim.className = "lineup-card-scrim";

      const num = document.createElement("div");
      num.className = "lineup-card-num";
      num.textContent = String(idx + 1).padStart(2, "0");

      const body = document.createElement("div");
      body.className = "lineup-card-body";
      const nameEl = document.createElement("div");
      nameEl.className = "lineup-card-name";
      nameEl.textContent = n.name;
      const tagEl = document.createElement("div");
      tagEl.className = "lineup-card-tagline";
      tagEl.textContent = n.tagline;
      body.append(nameEl, tagEl);

      if (state.showLineupResults && res && res.percent) {
        const resWrap = document.createElement("div");
        resWrap.className = "lineup-card-result";

        const row = document.createElement("div");
        row.className = "lineup-result-row";
        const pctEl = document.createElement("span");
        pctEl.className = "lineup-result-pct";
        pctEl.textContent = res.percent;
        row.appendChild(pctEl);

        if (Number.isFinite(res.votes)) {
          const votesEl = document.createElement("span");
          votesEl.className = "lineup-result-votes";
          votesEl.textContent = `${res.votes} гол.`;
          row.appendChild(votesEl);
        }

        const track = document.createElement("div");
        track.className = "lineup-result-track";
        const fill = document.createElement("div");
        fill.className = "lineup-result-fill";
        track.appendChild(fill);
        resWrap.append(row, track);
        body.appendChild(resWrap);

        requestAnimationFrame(() => {
          fill.style.width = `${Math.max(0, Math.min(100, res.percentNum || 0))}%`;
        });
      }

      card.append(img, scrim, num, body);
      lineupGrid.appendChild(card);
    });

    if (playSound) TPSAudio.playLineupChord();
  }

  function renderWinnerScene(nom, playSound) {
    const idx = Number.isInteger(state.winnerIndex) ? state.winnerIndex : 0;
    const winner = nom.nominees[idx] || nom.nominees[0];

    winnerNomTitle.textContent = nom.title;
    TPSFX.scrambleText(winnerName, winner.name, 650);
    winnerTagline.textContent = winner.tagline;
    applySmartImage(winnerPortraitImg, winner.winnerPhoto || winner.photo, winner.name);

    const res = state.resultsByNom[nom.id]?.[winner.id];
    if (res && res.percent) {
      winnerResultBox.classList.remove("hidden");
      winnerResultPercent.textContent = res.percent;
      winnerResultFill.style.width = "0%";
      requestAnimationFrame(() => {
        winnerResultFill.style.width = `${Math.max(0, Math.min(100, res.percentNum || 0))}%`;
      });
      if (Number.isFinite(res.votes)) {
        winnerResultVotes.textContent = `${res.votes} голосов`;
        winnerResultVotes.classList.remove("hidden");
      } else {
        winnerResultVotes.classList.add("hidden");
      }
    } else {
      winnerResultBox.classList.add("hidden");
    }

    state.announcedWinners[nom.id] = idx;

    if (playSound) {
      winnerFlash.classList.remove("is-flashing");
      void winnerFlash.offsetWidth;
      winnerFlash.classList.add("is-flashing");
      TPSAudio.playWinnerFanfare();
      setTimeout(fireWinnerConfetti, 280);
    }
  }

  function renderFinaleScene() {
    finaleWinnersGrid.innerHTML = "";

    SHOW_NOMINATIONS.forEach((nom) => {
      const winIdx = state.announcedWinners[nom.id];
      const winner = Number.isInteger(winIdx) ? nom.nominees[winIdx] : null;
      const card = document.createElement("div");
      card.className = "finale-card";

      const img = document.createElement("img");
      applySmartImage(img, winner ? winner.photo : "", winner ? winner.name : "?");

      const info = document.createElement("div");
      const nomEl = document.createElement("div");
      nomEl.className = "finale-card-nom";
      nomEl.textContent = nom.title;
      const winEl = document.createElement("div");
      winEl.className = "finale-card-winner";
      winEl.textContent = winner ? winner.name : "Победитель не выбран";
      info.append(nomEl, winEl);

      card.append(img, info);
      finaleWinnersGrid.appendChild(card);
    });

    fireWinnerConfetti();
  }

  // ================= ВИДЕО СОБЫТИЯ =================
  // ================= ВИДЕО СОБЫТИЯ =================
  nomineeVideo.addEventListener("loadedmetadata", () => {
    applyVideoAspectFraming();
  });

  nomineeVideo.addEventListener("loadeddata", () => {
    hideVideoLoading();
    drawAmbientFrame();
  });

  nomineeVideo.addEventListener("seeked", () => {
    drawAmbientFrame();
  });

  nomineeVideo.addEventListener("canplay", () => {
    hideVideoLoading();
    drawAmbientFrame();
  });

  nomineeVideo.addEventListener("canplaythrough", () => {
    hideVideoLoading();
  });

  nomineeVideo.addEventListener("waiting", () => {
    showVideoLoadingSoon();
  });

  nomineeVideo.addEventListener("playing", () => {
    hideVideoLoading();
    state.videoPlaying = true;
    TPSFX.setVideoPlaying(true);
    drawAmbientFrame();
    startAmbientLoop();
  });

  nomineeVideo.addEventListener("pause", () => {
    hideVideoLoading();
    state.videoPlaying = false;
    TPSFX.setVideoPlaying(false);
    stopAmbientLoop();
  });

  let lastTimeBroadcast = 0;

  nomineeVideo.addEventListener("timeupdate", () => {
    hideVideoLoading();
    const cur = nomineeVideo.currentTime || 0;
    const dur = nomineeVideo.duration || 0;
    state.videoTime = cur;
    state.videoDuration = dur;
    mediaTimeText.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    if (dur > 0) {
      mediaProgressFill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
    }
    const now = Date.now();
    if (now - lastTimeBroadcast >= 2000) {
      lastTimeBroadcast = now;
      publishState(false);
    }
  });

  nomineeVideo.addEventListener("ended", () => {
    hideVideoLoading();
    state.videoPlaying = false;
    state.videoEnded = true;
    TPSFX.setVideoPlaying(false);
    videoEndedBadge.classList.remove("hidden");
    publishState(false);
  });

  // ================= НАВИГАЦИЯ ПО СЦЕНАРИЮ =================
  function stepNext() {
    if (state.scene === "lobby") {
      state.scene = "intro";
      state.nomineeIndex = 0;
      state.momentIndex = 0;
      state.winnerIndex = null;
      renderScene();
      return;
    }

    if (state.scene === "intro") {
      state.scene = "nominee";
      state.nomineeIndex = 0;
      state.momentIndex = 0;
      renderScene();
      return;
    }

    if (state.scene === "nominee") {
      const nom = getCurrentNomination();
      const moments = getNomineeMoments(getCurrentNominee());
      if (state.momentIndex < moments.length - 1) {
        state.momentIndex++;
        applyNomineeContent(nom, true);
        triggerMediaSwapAnimation();
        publishState(true);
        return;
      }
      if (state.nomineeIndex < nom.nominees.length - 1) {
        state.nomineeIndex++;
        state.momentIndex = 0;
        transitionToNominee(nom, true);
        return;
      }
      state.scene = "lineup";
      renderScene();
      return;
    }

    if (state.scene === "lineup") {
      const nom = getCurrentNomination();
      if (Number.isInteger(state.announcedWinners[nom.id])) {
        goNextNomination();
      }
      return;
    }

    if (state.scene === "winner") {
      goNextNomination();
    }
  }

  function stepPrev() {
    if (state.scene === "finale") {
      state.scene = "winner";
      renderScene({ playSound: false });
      return;
    }
    if (state.scene === "winner") {
      state.scene = "lineup";
      renderScene({ playSound: false });
      return;
    }
    if (state.scene === "lineup") {
      const nom = getCurrentNomination();
      state.scene = "nominee";
      state.nomineeIndex = nom.nominees.length - 1;
      state.momentIndex = 0;
      renderScene({ playSound: false });
      return;
    }
    if (state.scene === "nominee") {
      if (state.momentIndex > 0) {
        state.momentIndex--;
        applyNomineeContent(getCurrentNomination(), true);
        triggerMediaSwapAnimation();
        publishState(true);
        return;
      }
      if (state.nomineeIndex > 0) {
        state.nomineeIndex--;
        state.momentIndex = 0;
        transitionToNominee(getCurrentNomination(), true);
        return;
      }
      state.scene = "intro";
      renderScene({ playSound: false });
      return;
    }
    if (state.scene === "intro") {
      if (state.nomIndex > 0) {
        state.nomIndex--;
        state.scene = "lineup";
        renderScene({ playSound: false });
      } else {
        state.scene = "lobby";
        renderScene({ playSound: false });
      }
    }
  }

  function goNextNomination() {
    state.showLineupResults = false;
    if (state.nomIndex < SHOW_NOMINATIONS.length - 1) {
      state.nomIndex++;
      state.scene = "intro";
      state.nomineeIndex = 0;
      state.momentIndex = 0;
      state.winnerIndex = null;
      renderScene();
    } else {
      state.scene = "finale";
      renderScene();
    }
  }

  // ================= ОБРАБОТКА КОМАНД С ПУЛЬТА =================
  function handleRemoteCommand(cmd) {
    if (!cmd || !cmd.type) return;

    if (cmd.type !== "TOGGLE_QR" && cmd.type !== "REQUEST_STATE") {
      tvQrModal.classList.add("hidden");
      dismissPreloader();
    }

    switch (cmd.type) {
      case "REQUEST_STATE":
        publishState(true);
        break;

      case "NEXT":
        stepNext();
        break;

      case "PREV":
        stepPrev();
        break;

      case "SET_NOMINATION": {
        const idx = Number(cmd.nomIndex);
        if (idx >= 0 && idx < SHOW_NOMINATIONS.length) {
          state.nomIndex = idx;
          state.scene = cmd.scene || "intro";
          state.nomineeIndex = 0;
          state.momentIndex = 0;
          state.showLineupResults = false;
          state.winnerIndex = state.announcedWinners[SHOW_NOMINATIONS[idx].id] ?? null;
          renderScene();
        }
        break;
      }

      case "SET_SCENE": {
        const allowed = ["lobby", "intro", "nominee", "lineup", "winner", "finale"];
        if (!allowed.includes(cmd.scene)) break;
        const alreadyOnNominee = state.scene === "nominee" && cmd.scene === "nominee";
        if (typeof cmd.showLineupResults === "boolean") {
          state.showLineupResults = cmd.showLineupResults;
        }
        state.scene = cmd.scene;
        if (Number.isInteger(cmd.nomineeIndex)) {
          const targetIdx = Math.max(0, Math.min(getCurrentNomination().nominees.length - 1, cmd.nomineeIndex));
          if (alreadyOnNominee && targetIdx !== state.nomineeIndex) {
            state.nomineeIndex = targetIdx;
            state.momentIndex = 0;
            transitionToNominee(getCurrentNomination(), true);
            break;
          }
          state.nomineeIndex = targetIdx;
          state.momentIndex = 0;
        }
        renderScene();
        break;
      }

      case "SET_MOMENT": {
        const wasNominee = state.scene === "nominee";
        if (!wasNominee) state.scene = "nominee";
        const moments = getNomineeMoments(getCurrentNominee());
        if (moments.length > 0) {
          const nextIdx = (state.momentIndex + (cmd.delta || 0) + moments.length) % moments.length;
          state.momentIndex = Number.isInteger(cmd.momentIndex) ? cmd.momentIndex : nextIdx;
          if (wasNominee) {
            applyNomineeContent(getCurrentNomination(), true);
            triggerMediaSwapAnimation();
            publishState(true);
          } else {
            renderScene();
          }
        }
        break;
      }

      case "VIDEO_TOGGLE": {
        if (state.scene !== "nominee") break;
        if (nomineeVideo.paused) {
          if (state.videoEnded) nomineeVideo.currentTime = 0;
          state.videoEnded = false;
          videoEndedBadge.classList.add("hidden");
          attemptPlayVideo();
        } else {
          nomineeVideo.pause();
          publishState(false);
        }
        break;
      }

      case "VIDEO_RESTART": {
        if (state.scene !== "nominee") break;
        nomineeVideo.currentTime = 0;
        state.videoEnded = false;
        videoEndedBadge.classList.add("hidden");
        attemptPlayVideo();
        break;
      }

      case "VIDEO_MUTE_TOGGLE": {
        state.videoMuted = !state.videoMuted;
        nomineeVideo.muted = state.videoMuted;
        videoUnmutePrompt.classList.add("hidden");
        publishState(false);
        break;
      }

      case "TOGGLE_SUSPENSE": {
        if (state.scene !== "lineup") {
          state.scene = "lineup";
          renderScene({ playSound: false });
        }
        if (state.suspense) {
          stopSuspenseVisuals();
        } else {
          startSuspenseVisuals();
        }
        publishState(true);
        break;
      }

      case "REVEAL_WINNER": {
        const nom = getCurrentNomination();
        const wIdx = Number(cmd.nomineeIndex);
        if (wIdx >= 0 && wIdx < nom.nominees.length) {
          state.winnerIndex = wIdx;
          state.scene = "winner";
          renderScene({ playSound: true, wipe: false });
        }
        break;
      }

      case "CONFETTI":
        fireWinnerConfetti();
        break;

      case "NEXT_NOMINATION":
        goNextNomination();
        break;

      case "TOGGLE_SFX":
        state.sfxEnabled = typeof cmd.enabled === "boolean" ? cmd.enabled : !state.sfxEnabled;
        TPSAudio.setEnabled(state.sfxEnabled);
        publishState(false);
        break;

      case "TOGGLE_QR":
        tvQrModal.classList.toggle("hidden");
        break;

      case "SET_RESULTS": {
        if (cmd.resultsByNom && typeof cmd.resultsByNom === "object") {
          for (const [nomId, map] of Object.entries(cmd.resultsByNom)) {
            state.resultsByNom[nomId] = { ...(state.resultsByNom[nomId] || {}), ...(map || {}) };
          }
          if (state.scene === "lineup") {
            renderLineupScene(getCurrentNomination(), false);
          } else if (state.scene === "winner") {
            renderWinnerScene(getCurrentNomination(), false);
          }
          publishState(false);
        }
        break;
      }

      case "TOGGLE_LINEUP_RESULTS": {
        state.showLineupResults = typeof cmd.show === "boolean" ? cmd.show : !state.showLineupResults;
        if (state.scene === "lineup") {
          renderLineupScene(getCurrentNomination(), false);
        }
        publishState(true);
        break;
      }
    }
  }

  // ================= ПУБЛИКАЦИЯ СОСТОЯНИЯ =================
  function publishState(broadcastNtfy = true) {
    if (!syncSession) return;
    state.rev++;
    const nom = getCurrentNomination();
    const nominee = getCurrentNominee();
    const moments = getNomineeMoments(nominee);

    syncSession.publishState(
      {
        sessionId: state.sessionId,
        rev: state.rev,
        room: roomId,
        scene: state.scene,
        nomIndex: state.nomIndex,
        totalNominations: SHOW_NOMINATIONS.length,
        nominationId: nom.id,
        nominationTitle: nom.title,
        nomineeIndex: state.nomineeIndex,
        nomineeName: nominee.name,
        momentIndex: state.momentIndex,
        momentCount: moments.length,
        hasVideo: moments[state.momentIndex]?.type === "video",
        videoPlaying: state.videoPlaying,
        videoMuted: state.videoMuted,
        videoEnded: state.videoEnded,
        videoTime: Math.floor(state.videoTime),
        videoDuration: Math.floor(state.videoDuration),
        suspense: state.suspense,
        showLineupResults: state.showLineupResults,
        winnerIndex: state.winnerIndex,
        sfxEnabled: state.sfxEnabled,
        announcedWinners: state.announcedWinners
      },
      { broadcastNtfy }
    );
  }

  // ================= ЗАПУСК СИНХРОНИЗАЦИИ =================
  function startSync() {
    if (syncSession) syncSession.destroy();
    updateQrDisplays();

    syncSession = TPSSync.createSession({
      role: "tv",
      room: roomId,
      onCommand: handleRemoteCommand,
      onPresence: (count) => {
        if (lobbyRemoteCount) lobbyRemoteCount.textContent = String(count);
        if (lobbyRemoteStatus) lobbyRemoteStatus.classList.toggle("has-remotes", count > 0);
      }
    });

    publishState(true);
  }

  // ================= ИНТЕРАКТИВНЫЕ КЛИКИ НА ТВ =================
  async function unlockTvAudioAndFullscreen(tryFs = true) {
    await TPSAudio.unlock();
    TPSAudio.playNomineeSwitch();
    if (state.videoMuted && !nomineeVideo.paused) {
      state.videoMuted = false;
      nomineeVideo.muted = false;
      videoUnmutePrompt.classList.add("hidden");
      publishState(false);
    }
    if (tryFs && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {}
    }
  }

  btnUnlockStage.addEventListener("click", () => unlockTvAudioAndFullscreen(true));

  btnLobbyStartLocal.addEventListener("click", async () => {
    await unlockTvAudioAndFullscreen(false);
    stepNext();
  });

  btnNewRoom.addEventListener("click", () => {
    roomId = TPSSync.generateRoomCode();
    localStorage.setItem(SHOW_CONFIG.ROOM_STORAGE_KEY, roomId);
    startSync();
  });

  btnCloseQrModal.addEventListener("click", () => {
    tvQrModal.classList.add("hidden");
  });

  videoUnmutePrompt.addEventListener("click", () => {
    state.videoMuted = false;
    nomineeVideo.muted = false;
    videoUnmutePrompt.classList.add("hidden");
    TPSAudio.unlock();
    publishState(false);
  });

  mediaVideoWrap.addEventListener("click", () => {
    if (state.videoMuted) {
      state.videoMuted = false;
      nomineeVideo.muted = false;
      videoUnmutePrompt.classList.add("hidden");
      TPSAudio.unlock();
    } else if (nomineeVideo.paused) {
      attemptPlayVideo();
    } else {
      nomineeVideo.pause();
    }
    publishState(false);
  });

  // Горячие клавиши на ТВ (резервное управление)
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowRight" || e.code === "PageDown") {
      e.preventDefault();
      TPSAudio.unlock();
      stepNext();
    } else if (e.code === "ArrowLeft" || e.code === "PageUp") {
      e.preventDefault();
      stepPrev();
    } else if (e.key === "q" || e.key === "Q" || e.key === "й" || e.key === "Й") {
      tvQrModal.classList.toggle("hidden");
    } else if (e.key === "f" || e.key === "F" || e.key === "а" || e.key === "А") {
      unlockTvAudioAndFullscreen(true);
    } else if (e.key === "Escape") {
      tvQrModal.classList.add("hidden");
    }
  });

  // ================= ПРЕДЗАГРУЗКА МЕДИА В ПАМЯТЬ =================
  function inferMimeType(src, headerType = "") {
    const clean = String(src || "").split("?")[0].toLowerCase();
    if (clean.endsWith(".mp4")) return "video/mp4";
    if (clean.endsWith(".mov")) return "video/quicktime";
    if (clean.endsWith(".webm")) return "video/webm";
    if (clean.endsWith(".png")) return "image/png";
    if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
    if (clean.endsWith(".gif")) return "image/gif";
    if (clean.endsWith(".webp")) return "image/webp";
    if (headerType && /^(video|image)\//i.test(headerType)) return headerType;
    return "application/octet-stream";
  }

  function collectAllMediaTasks() {
    const seen = new Set();
    const videos = [];
    const gallery = [];
    const portraits = [];

    const pushTask = (list, src, kind) => {
      if (!src || /^data:/i.test(src) || seen.has(src)) return;
      seen.add(src);
      list.push({ src, kind });
    };

    for (const nom of SHOW_NOMINATIONS) {
      for (const n of nom.nominees) {
        for (const m of getNomineeMoments(n)) {
          if (m.type === "video") pushTask(videos, m.src, "video");
          else pushTask(gallery, m.src, "image");
        }
      }
    }
    for (const nom of SHOW_NOMINATIONS) {
      for (const n of nom.nominees) {
        pushTask(portraits, n.photo, "image");
        if (n.winnerPhoto) pushTask(portraits, n.winnerPhoto, "image");
      }
    }

    return [...gallery, ...portraits, ...videos];
  }

  const MAX_BLOB_RAM_BYTES = 62 * 1024 * 1024;
  let blobRamBytes = 0;

  async function fetchIntoBlob(src, kind, onChunk) {
    const tryUrls = [src];
    const fb = getFallbackAssetUrl(src);
    if (fb) tryUrls.push(fb);

    for (const url of tryUrls) {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 14000) : null;
      try {
        const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
        if (!res.ok) {
          if (timer) clearTimeout(timer);
          continue;
        }

        const mime = inferMimeType(src, res.headers.get("content-type"));
        const chunks = [];
        let fileBytes = 0;

        if (res.body && typeof res.body.getReader === "function") {
          const reader = res.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              fileBytes += value.byteLength;
              onChunk(value.byteLength);
            }
          }
        } else {
          const buf = await res.arrayBuffer();
          fileBytes = buf.byteLength;
          chunks.push(buf);
          onChunk(fileBytes);
        }

        if (timer) clearTimeout(timer);

        // Картинки всегда держим в RAM; видео — в пределах безопасного лимита 62 МБ, остальные остаются в HTTP-кэше браузера
        if (kind !== "video" || blobRamBytes + fileBytes <= MAX_BLOB_RAM_BYTES) {
          blobRamBytes += fileBytes;
          const blob = new Blob(chunks, { type: mime });
          return URL.createObjectURL(blob);
        }
        return "__http_cached__";
      } catch {
        if (timer) clearTimeout(timer);
      }
    }
    return null;
  }

  function dismissPreloader() {
    if (preloaderOverlay) {
      preloaderOverlay.classList.add("is-done");
    }
  }

  async function startPreloadingAllMedia() {
    if (window.location.protocol === "file:") {
      if (lobbyPreloadStatus) lobbyPreloadStatus.textContent = "Локальный режим (без предзагрузки)";
      dismissPreloader();
      return;
    }

    const tasks = collectAllMediaTasks();
    const total = tasks.length;
    if (total === 0) {
      dismissPreloader();
      return;
    }

    let doneCount = 0;
    let loadedBytes = 0;
    let cursor = 0;
    let userSkipped = false;

    if (btnSkipPreload) {
      btnSkipPreload.addEventListener("click", () => {
        userSkipped = true;
        dismissPreloader();
      });
    }

    const updateProgressUI = (currentSrc) => {
      const pct = Math.min(100, Math.round((doneCount / total) * 100));
      const mb = (loadedBytes / (1024 * 1024)).toFixed(1);
      if (preloadCounts) preloadCounts.textContent = `${doneCount} / ${total} файлов • ${mb} МБ`;
      if (preloadPercent) preloadPercent.textContent = `${pct}%`;
      if (preloadBarFill) preloadBarFill.style.width = `${pct}%`;
      if (preloadCurrentFile && currentSrc) {
        preloadCurrentFile.textContent = `Загрузка: ${currentSrc}`;
      }
      if (lobbyPreloadStatus) {
        lobbyPreloadStatus.textContent = pct >= 100 ? `100% (${mb} МБ)` : `${pct}%`;
      }
    };

    updateProgressUI("Инициализация...");

    let cachedFiles = 0;

    async function worker() {
      while (cursor < tasks.length) {
        const task = tasks[cursor++];
        if (!PRELOADED_BLOB_MAP.has(task.src)) {
          updateProgressUI(task.src);
          const result = await fetchIntoBlob(task.src, task.kind, (bytes) => {
            loadedBytes += bytes;
            updateProgressUI(null);
          });
          if (result) {
            cachedFiles++;
            if (result !== "__http_cached__") {
              PRELOADED_BLOB_MAP.set(task.src, result);
            }
          }
        } else {
          cachedFiles++;
        }
        doneCount++;
        updateProgressUI(null);
      }
    }

    const concurrency = Math.min(2, tasks.length);
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    if (preloadCurrentFile) {
      preloadCurrentFile.textContent = `Готово! Предзагружено: ${cachedFiles} из ${total} файлов`;
    }
    if (lobbyPreloadStatus) {
      const mb = (loadedBytes / (1024 * 1024)).toFixed(1);
      lobbyPreloadStatus.textContent = `${cachedFiles}/${total} (${mb} МБ)`;
    }
    if (lobbyPreloadPill) {
      lobbyPreloadPill.classList.add("has-remotes");
    }
    if (!userSkipped) {
      setTimeout(dismissPreloader, 350);
    }
  }

  // Инициализация
  if (lobbyBrandTitle) {
    TPSFX.scrambleText(lobbyBrandTitle, "TPSLAY 2026", 680);
  }
  startSync();
  startPreloadingAllMedia();
});
