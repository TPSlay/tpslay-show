/**
 * TPSLAY 2026 — Логика мобильного пульта ведущего
 */

document.addEventListener("DOMContentLoaded", () => {
  const RECENT_ROOM_KEY = "tpslay2026_remote_recent_room";
  const MANUAL_RESULTS_KEY = "tpslay2026_manual_results";

  // Оптимистичное локальное зеркало состояния ТВ
  const tvState = {
    sessionId: "",
    room: "",
    scene: "lobby",
    nomIndex: 0,
    nomineeIndex: 0,
    momentIndex: 0,
    momentCount: 0,
    hasVideo: false,
    videoPlaying: false,
    videoMuted: false,
    videoEnded: false,
    videoTime: 0,
    videoDuration: 0,
    suspense: false,
    showLineupResults: false,
    winnerIndex: null,
    sfxEnabled: true,
    announcedWinners: {},
    rev: 0
  };

  let syncSession = null;
  let stagedWinnerIdx = null;
  let lastRenderedNomIdx = -1;
  let localResultsByNom = {
    ...(typeof TPSResults !== "undefined" ? TPSResults.getEmbeddedResults() : {})
  };
  mergeResults(loadManualResults());

  // ================= DOM ЭЛЕМЕНТЫ =================
  const connectScreen = document.getElementById("remote-connect-screen");
  const remoteApp = document.getElementById("remote-app");
  const connectForm = document.getElementById("connect-form");
  const roomCodeInput = document.getElementById("room-code-input");
  const recentRoomWrap = document.getElementById("recent-room-wrap");
  const btnUseRecentRoom = document.getElementById("btn-use-recent-room");

  const connPill = document.getElementById("conn-pill");
  const connLabel = document.getElementById("conn-label");
  const headerRoomTag = document.getElementById("header-room-tag");
  const btnSfxToggle = document.getElementById("btn-sfx-toggle");
  const btnQrOnTv = document.getElementById("btn-qr-on-tv");
  const btnChangeRoom = document.getElementById("btn-change-room");

  const nomTabs = document.getElementById("nom-tabs");
  const mirrorSceneTag = document.getElementById("mirror-scene-tag");
  const mirrorMainText = document.getElementById("mirror-main-text");
  const mirrorSubText = document.getElementById("mirror-sub-text");

  const btnStepPrev = document.getElementById("btn-step-prev");
  const btnStepNext = document.getElementById("btn-step-next");
  const btnStepNextLabel = document.getElementById("btn-step-next-label");
  const stepPills = Array.from(document.querySelectorAll(".step-pill"));

  const mediaDeck = document.getElementById("media-deck");
  const remoteVideoTimer = document.getElementById("remote-video-timer");
  const remoteVideoProgress = document.getElementById("remote-video-progress");
  const mediaControlsRow = document.getElementById("media-controls-row");
  const btnVidToggle = document.getElementById("btn-vid-toggle");
  const btnVidRestart = document.getElementById("btn-vid-restart");
  const btnVidMute = document.getElementById("btn-vid-mute");
  const momentsNavRow = document.getElementById("moments-nav-row");
  const btnMomentPrev = document.getElementById("btn-moment-prev");
  const momentCounterLabel = document.getElementById("moment-counter-label");
  const btnMomentNext = document.getElementById("btn-moment-next");

  const envelopeDeck = document.getElementById("envelope-deck");
  const chkInstantReveal = document.getElementById("chk-instant-reveal");
  const btnSuspenseToggle = document.getElementById("btn-suspense-toggle");
  const winnerCandidatesGrid = document.getElementById("winner-candidates-grid");
  const btnConfirmWinner = document.getElementById("btn-confirm-winner");
  const btnConfirmWinnerLabel = document.getElementById("btn-confirm-winner-label");
  const postWinnerActions = document.getElementById("post-winner-actions");
  const btnShowLineupWithPct = document.getElementById("btn-show-lineup-with-pct");
  const btnMoreConfetti = document.getElementById("btn-more-confetti");
  const btnBackToLineup = document.getElementById("btn-back-to-lineup");

  const btnPrevNomination = document.getElementById("btn-prev-nomination");
  const btnNextNomination = document.getElementById("btn-next-nomination");

  const sheetSyncBadge = document.getElementById("sheet-sync-badge");
  const btnRefreshSheet = document.getElementById("btn-refresh-sheet");
  const btnToggleLineupPct = document.getElementById("btn-toggle-lineup-pct");
  const manualPctForm = document.getElementById("manual-pct-form");
  const inputManualPct = document.getElementById("input-manual-pct");

  // ================= УТИЛИТЫ =================
  function loadManualResults() {
    try {
      const raw = localStorage.getItem(MANUAL_RESULTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function mergeResults(incoming) {
    if (!incoming) return;
    for (const [nomId, map] of Object.entries(incoming)) {
      localResultsByNom[nomId] = { ...(localResultsByNom[nomId] || {}), ...(map || {}) };
    }
  }

  function saveManualOverride(nomId, nomineeId, resultObj) {
    const manual = loadManualResults();
    if (!manual[nomId]) manual[nomId] = {};
    manual[nomId][nomineeId] = resultObj;
    try {
      localStorage.setItem(MANUAL_RESULTS_KEY, JSON.stringify(manual));
    } catch {}
  }
  function buzz(ms = 16) {
    try {
      navigator.vibrate?.(ms);
    } catch {}
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const total = Math.floor(sec);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function normalizeRoomInput(val) {
    let clean = String(val || "").toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (/^[A-Z0-9]{4}$/.test(clean)) clean = "TPS-" + clean;
    return TPSSync.sanitizeRoom(clean);
  }

  function getCurrentNom() {
    return SHOW_NOMINATIONS[tvState.nomIndex] || SHOW_NOMINATIONS[0];
  }

  function send(cmd) {
    if (!syncSession) return;
    buzz(16);
    syncSession.sendCommand(cmd);
  }

  // ================= РЕНДЕР ПУЛЬТА =================
  function renderNominationTabs() {
    nomTabs.innerHTML = "";
    SHOW_NOMINATIONS.forEach((nom, idx) => {
      const btn = document.createElement("button");
      btn.className = "nom-tab";
      if (idx === tvState.nomIndex && tvState.scene !== "finale") btn.classList.add("is-active");
      const done = Number.isInteger(tvState.announcedWinners[nom.id]);
      if (done) btn.classList.add("is-done");
      btn.textContent = `${idx + 1}. ${nom.title}${done ? " ✓" : ""}`;
      btn.addEventListener("click", () => {
        stagedWinnerIdx = null;
        tvState.nomIndex = idx;
        tvState.scene = "intro";
        tvState.nomineeIndex = 0;
        tvState.momentIndex = 0;
        send({ type: "SET_NOMINATION", nomIndex: idx, scene: "intro" });
        renderUI();
      });
      nomTabs.appendChild(btn);
    });
    const activeTab = nomTabs.querySelector(".nom-tab.is-active");
    if (activeTab) {
      activeTab.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
  }

  function renderWinnerCandidates(forceRebuild = false) {
    const nom = getCurrentNom();
    if (forceRebuild || lastRenderedNomIdx !== tvState.nomIndex) {
      lastRenderedNomIdx = tvState.nomIndex;
      winnerCandidatesGrid.innerHTML = "";
      nom.nominees.forEach((n, idx) => {
        const btn = document.createElement("button");
        btn.className = "winner-cand-btn";
        btn.dataset.idx = String(idx);

        const img = document.createElement("img");
        img.className = "winner-cand-img";
        img.alt = n.name;
        applySmartImage(img, n.photo, n.name);

        const info = document.createElement("div");
        info.className = "winner-cand-info";

        const span = document.createElement("span");
        span.className = "winner-cand-name";
        span.textContent = `${idx + 1}. ${n.name}`;

        const pctSpan = document.createElement("span");
        pctSpan.className = "winner-cand-pct hidden";
        pctSpan.dataset.nomineeId = n.id;

        info.append(span, pctSpan);
        btn.append(img, info);
        btn.addEventListener("click", () => onWinnerCandidateTap(idx));
        winnerCandidatesGrid.appendChild(btn);
      });
    }

    const nomResults = localResultsByNom[nom.id] || {};
    const liveWinIdx = tvState.scene === "winner" ? tvState.winnerIndex : tvState.announcedWinners[nom.id];
    winnerCandidatesGrid.querySelectorAll(".winner-cand-btn").forEach((el, idx) => {
      el.classList.toggle("is-staged", idx === stagedWinnerIdx);
      el.classList.toggle("is-live-winner", idx === liveWinIdx);
      const n = nom.nominees[idx];
      const pctEl = el.querySelector(".winner-cand-pct");
      const r = n ? nomResults[n.id] : null;
      if (pctEl) {
        if (r && r.percent) {
          pctEl.textContent = Number.isFinite(r.votes) ? `${r.percent} (${r.votes} гол.)` : r.percent;
          pctEl.classList.remove("hidden");
        } else {
          pctEl.classList.add("hidden");
        }
      }
    });

    if (stagedWinnerIdx !== null && nom.nominees[stagedWinnerIdx]) {
      btnConfirmWinner.classList.remove("hidden");
      btnConfirmWinnerLabel.textContent = `👑 ОТКРЫТЬ: ${nom.nominees[stagedWinnerIdx].name}`;
    } else {
      btnConfirmWinner.classList.add("hidden");
    }
  }

  function onWinnerCandidateTap(idx) {
    const nom = getCurrentNom();
    if (!nom.nominees[idx]) return;

    if (chkInstantReveal.checked) {
      stagedWinnerIdx = null;
      tvState.winnerIndex = idx;
      tvState.scene = "winner";
      tvState.announcedWinners[nom.id] = idx;
      send({ type: "REVEAL_WINNER", nomineeIndex: idx });
      renderUI();
      return;
    }

    buzz(14);
    stagedWinnerIdx = stagedWinnerIdx === idx ? null : idx;
    renderWinnerCandidates(false);
  }

  function updatePrimaryCta() {
    const nom = getCurrentNom();
    const nominee = nom.nominees[tvState.nomineeIndex] || nom.nominees[0];
    const moments = getNomineeMoments(nominee);

    btnStepNext.classList.remove("is-muted-cta");

    if (tvState.scene === "lobby") {
      btnStepNextLabel.textContent = `🚀 НАЧАТЬ ШОУ (${nom.title})`;
    } else if (tvState.scene === "intro") {
      btnStepNextLabel.textContent = `👤 ПОКАЗАТЬ 1-ГО: ${nom.nominees[0]?.name || ""}`;
    } else if (tvState.scene === "nominee") {
      if (tvState.momentIndex < moments.length - 1) {
        btnStepNextLabel.textContent = `🎞 СЛЕДУЮЩИЙ МОМЕНТ (${tvState.momentIndex + 2}/${moments.length})`;
      } else if (tvState.nomineeIndex < nom.nominees.length - 1) {
        const nextN = nom.nominees[tvState.nomineeIndex + 1];
        btnStepNextLabel.textContent = `➡ НОМИНАНТ ${tvState.nomineeIndex + 2}/4: ${nextN.name}`;
      } else {
        btnStepNextLabel.textContent = "🖼 ВЫВЕСТИ ВСЕХ 4 НА ЭКРАН";
      }
    } else if (tvState.scene === "lineup") {
      if (Number.isInteger(tvState.announcedWinners[nom.id])) {
        if (tvState.nomIndex < SHOW_NOMINATIONS.length - 1) {
          btnStepNextLabel.textContent = `🎬 СЛЕД. НОМИНАЦИЯ: ${SHOW_NOMINATIONS[tvState.nomIndex + 1].title}`;
        } else {
          btnStepNextLabel.textContent = "🏁 ФИНАЛ ЦЕРЕМОНИИ";
        }
      } else {
        btnStepNext.classList.add("is-muted-cta");
        btnStepNextLabel.textContent = "👇 ВЫБЕРИТЕ ПОБЕДИТЕЛЯ ИЗ КОНВЕРТА";
      }
    } else if (tvState.scene === "winner") {
      if (tvState.nomIndex < SHOW_NOMINATIONS.length - 1) {
        btnStepNextLabel.textContent = `🎬 СЛЕД. НОМИНАЦИЯ: ${SHOW_NOMINATIONS[tvState.nomIndex + 1].title}`;
      } else {
        btnStepNextLabel.textContent = "🏁 ФИНАЛ ЦЕРЕМОНИИ";
      }
    } else if (tvState.scene === "finale") {
      btnStepNext.classList.add("is-muted-cta");
      btnStepNextLabel.textContent = "🏁 ЦЕРЕМОНИЯ ЗАВЕРШЕНА";
    }
  }

  function renderUI() {
    const nom = getCurrentNom();
    const nominee = nom.nominees[tvState.nomineeIndex] || nom.nominees[0];
    const moments = getNomineeMoments(nominee);

    renderNominationTabs();

    // Зеркало текущего экрана ТВ
    const sceneNames = {
      lobby: "Лобби / QR",
      intro: "Заставка",
      nominee: `Участник ${tvState.nomineeIndex + 1}/4`,
      lineup: "4 портрета",
      winner: "Победитель!",
      finale: "Финал"
    };
    mirrorSceneTag.textContent = sceneNames[tvState.scene] || tvState.scene;

    if (tvState.scene === "lobby") {
      mirrorMainText.textContent = "Экран ожидания (QR-код)";
      mirrorSubText.textContent = `Первая номинация: ${nom.title}`;
    } else if (tvState.scene === "intro") {
      mirrorMainText.textContent = `Заставка: ${nom.title}`;
      mirrorSubText.textContent = nom.badge;
    } else if (tvState.scene === "nominee") {
      mirrorMainText.textContent = nominee.name;
      const curMoment = moments[tvState.momentIndex];
      mirrorSubText.textContent = curMoment ? `Момент: ${curMoment.title || "Видео/Фото"}` : "Профайл без видео";
    } else if (tvState.scene === "lineup") {
      mirrorMainText.textContent = `4 портрета: ${nom.title}`;
      mirrorSubText.textContent = tvState.suspense ? "🥁 Идёт саспенс перед открытием конверта" : "Готово к открытию конверта";
    } else if (tvState.scene === "winner") {
      const w = nom.nominees[tvState.winnerIndex] || nominee;
      mirrorMainText.textContent = `👑 ${w.name}`;
      mirrorSubText.textContent = `Победитель номинации «${nom.title}»`;
    } else {
      mirrorMainText.textContent = "Итоги TPSLAY 2026";
      mirrorSubText.textContent = "Все победители на экране";
    }

    updatePrimaryCta();

    // Подсветка быстрых переходов
    stepPills.forEach((pill) => {
      const s = pill.dataset.scene;
      const nIdx = pill.dataset.nominee !== undefined ? Number(pill.dataset.nominee) : null;
      const active = s === tvState.scene && (nIdx === null || nIdx === tvState.nomineeIndex);
      pill.classList.toggle("is-active", active);
    });

    // Медиа-пульт
    const hasMoments = tvState.scene === "nominee" && moments.length > 0;
    mediaDeck.classList.toggle("hidden", !hasMoments);
    if (hasMoments) {
      const activeMoment = moments[tvState.momentIndex];
      const isVid = activeMoment?.type === "video";
      mediaControlsRow.classList.toggle("hidden", !isVid);
      remoteVideoTimer.classList.toggle("hidden", !isVid);
      remoteVideoTimer.textContent = `${formatTime(tvState.videoTime)} / ${formatTime(tvState.videoDuration)}`;
      const pct = tvState.videoDuration > 0 ? Math.min(100, (tvState.videoTime / tvState.videoDuration) * 100) : 0;
      remoteVideoProgress.style.width = `${pct}%`;

      btnVidToggle.textContent = tvState.videoPlaying ? "⏸ Пауза" : "▶ Плей";
      btnVidMute.textContent = tvState.videoMuted ? "🔇 Звук выкл" : "🔊 Звук ТВ";
      btnVidMute.classList.toggle("is-active", tvState.videoMuted);

      momentsNavRow.classList.toggle("hidden", moments.length <= 1);
      momentCounterLabel.textContent = `Момент ${tvState.momentIndex + 1} / ${moments.length}`;
    }

    // Конверт и победитель
    envelopeDeck.classList.toggle("is-highlighted", tvState.scene === "lineup");
    btnSuspenseToggle.classList.toggle("is-on", Boolean(tvState.suspense));
    btnSuspenseToggle.textContent = tvState.suspense
      ? "🥁 ОСТАНОВИТЬ САСПЕНС"
      : "🥁 БАРАБАННАЯ ДРОБЬ / САСПЕНС";
    postWinnerActions.classList.toggle("hidden", tvState.scene !== "winner");

    btnSfxToggle.classList.toggle("is-off", !tvState.sfxEnabled);
    btnSfxToggle.textContent = tvState.sfxEnabled ? "🔊 SFX" : "🔇 SFX";
    btnToggleLineupPct.classList.toggle("is-active", Boolean(tvState.showLineupResults));
    btnToggleLineupPct.textContent = tvState.showLineupResults ? "📊 Скрыть % на 4" : "📊 % на 4 портретах";

    renderWinnerCandidates(false);
  }

  // ================= ПОДКЛЮЧЕНИЕ К КОМНАТЕ =================
  function connectToRoom(room) {
    const cleanRoom = TPSSync.sanitizeRoom(room);
    localStorage.setItem(RECENT_ROOM_KEY, cleanRoom);
    tvState.room = cleanRoom;
    headerRoomTag.textContent = cleanRoom;

    connectScreen.classList.add("hidden");
    remoteApp.classList.remove("hidden");

    if (syncSession) syncSession.destroy();

    syncSession = TPSSync.createSession({
      role: "remote",
      room: cleanRoom,
      onState: (incoming) => {
        if (!incoming || typeof incoming !== "object") return;
        const sameSession = tvState.sessionId && incoming.sessionId === tvState.sessionId;
        if (sameSession && (incoming.rev || 0) < (tvState.rev || 0)) {
          return;
        }
        const prevNom = tvState.nomIndex;
        Object.assign(tvState, incoming);
        if (prevNom !== tvState.nomIndex) {
          stagedWinnerIdx = null;
        }
        renderUI();
      },
      onStatusChange: (st) => {
        connPill.classList.toggle("is-online", st.connected);
        connLabel.textContent = st.connected ? "На связи с ТВ" : "Подключение...";
      }
    });

    syncSession.sendCommand({ type: "REQUEST_STATE" });
    const loadedNoms = Object.keys(localResultsByNom).length;
    if (loadedNoms > 0) {
      sheetSyncBadge.classList.add("is-ok");
      sheetSyncBadge.textContent = `Итоги: ${loadedNoms}/18`;
      syncSession.sendCommand({ type: "SET_RESULTS", resultsByNom: localResultsByNom });
    }
    renderUI();
  }

  async function refreshSheetResults() {
    if (typeof TPSResults === "undefined") return;
    sheetSyncBadge.classList.remove("is-ok");
    sheetSyncBadge.textContent = "Загрузка...";
    const res = await TPSResults.fetchFromGoogleSheet();
    if (res.ok) {
      mergeResults(res.resultsByNom);
      sheetSyncBadge.classList.add("is-ok");
      sheetSyncBadge.textContent = `Таблица: ${res.nominationsLoaded}/18`;
      if (syncSession) {
        syncSession.sendCommand({ type: "SET_RESULTS", resultsByNom: localResultsByNom });
      }
      renderUI();
    } else {
      sheetSyncBadge.textContent = "Доступ закрыт (введите % вручную)";
    }
  }

  // ================= ОБРАБОТЧИКИ КНОПОК =================
  connectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = normalizeRoomInput(roomCodeInput.value);
    if (!val) return;
    const url = new URL(window.location.href);
    url.searchParams.set("room", val);
    window.history.replaceState({}, "", url.toString());
    connectToRoom(val);
  });

  btnUseRecentRoom.addEventListener("click", () => {
    const recent = localStorage.getItem(RECENT_ROOM_KEY);
    if (recent) connectToRoom(recent);
  });

  btnChangeRoom.addEventListener("click", () => {
    if (syncSession) syncSession.destroy();
    remoteApp.classList.add("hidden");
    connectScreen.classList.remove("hidden");
    roomCodeInput.value = tvState.room || "";
  });

  btnSfxToggle.addEventListener("click", () => {
    tvState.sfxEnabled = !tvState.sfxEnabled;
    send({ type: "TOGGLE_SFX", enabled: tvState.sfxEnabled });
    renderUI();
  });

  btnQrOnTv.addEventListener("click", () => {
    send({ type: "TOGGLE_QR" });
  });

  btnStepNext.addEventListener("click", () => {
    const nom = getCurrentNom();
    if (tvState.scene === "lineup" && !Number.isInteger(tvState.announcedWinners[nom.id])) {
      envelopeDeck.scrollIntoView({ behavior: "smooth", block: "center" });
      buzz(10);
      return;
    }
    send({ type: "NEXT" });
  });

  btnStepPrev.addEventListener("click", () => {
    send({ type: "PREV" });
  });

  stepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const scene = pill.dataset.scene;
      const nomIdx = pill.dataset.nominee !== undefined ? Number(pill.dataset.nominee) : undefined;
      stagedWinnerIdx = null;
      tvState.scene = scene;
      if (nomIdx !== undefined) {
        tvState.nomineeIndex = nomIdx;
        tvState.momentIndex = 0;
      }
      send({ type: "SET_SCENE", scene, nomineeIndex: nomIdx });
      renderUI();
    });
  });

  btnVidToggle.addEventListener("click", () => send({ type: "VIDEO_TOGGLE" }));
  btnVidRestart.addEventListener("click", () => send({ type: "VIDEO_RESTART" }));
  btnVidMute.addEventListener("click", () => send({ type: "VIDEO_MUTE_TOGGLE" }));
  btnMomentPrev.addEventListener("click", () => send({ type: "SET_MOMENT", delta: -1 }));
  btnMomentNext.addEventListener("click", () => send({ type: "SET_MOMENT", delta: 1 }));

  btnSuspenseToggle.addEventListener("click", () => {
    tvState.suspense = !tvState.suspense;
    send({ type: "TOGGLE_SUSPENSE" });
    renderUI();
  });

  btnConfirmWinner.addEventListener("click", () => {
    if (stagedWinnerIdx === null) return;
    const idx = stagedWinnerIdx;
    const nom = getCurrentNom();
    stagedWinnerIdx = null;
    tvState.winnerIndex = idx;
    tvState.scene = "winner";
    tvState.announcedWinners[nom.id] = idx;
    buzz(45);
    send({ type: "REVEAL_WINNER", nomineeIndex: idx });
    renderUI();
  });

  btnShowLineupWithPct.addEventListener("click", () => {
    tvState.scene = "lineup";
    tvState.showLineupResults = true;
    send({ type: "SET_SCENE", scene: "lineup", showLineupResults: true });
    renderUI();
  });

  btnMoreConfetti.addEventListener("click", () => send({ type: "CONFETTI" }));

  btnBackToLineup.addEventListener("click", () => {
    tvState.scene = "lineup";
    tvState.showLineupResults = false;
    send({ type: "SET_SCENE", scene: "lineup", showLineupResults: false });
    renderUI();
  });

  btnPrevNomination.addEventListener("click", () => {
    const prev = Math.max(0, tvState.nomIndex - 1);
    stagedWinnerIdx = null;
    tvState.nomIndex = prev;
    tvState.scene = "intro";
    tvState.nomineeIndex = 0;
    send({ type: "SET_NOMINATION", nomIndex: prev, scene: "intro" });
    renderUI();
  });

  btnNextNomination.addEventListener("click", () => {
    stagedWinnerIdx = null;
    send({ type: "NEXT_NOMINATION" });
  });

  btnRefreshSheet.addEventListener("click", () => {
    buzz(14);
    refreshSheetResults();
  });

  btnToggleLineupPct.addEventListener("click", () => {
    tvState.showLineupResults = !tvState.showLineupResults;
    send({ type: "TOGGLE_LINEUP_RESULTS", show: tvState.showLineupResults });
    renderUI();
  });

  manualPctForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = String(inputManualPct.value || "").trim();
    const parsed = TPSResults.parsePercentValue(raw, raw.includes("%") ? raw : `${raw}%`);
    if (!parsed) return;

    const nom = getCurrentNom();
    let targetIdx = stagedWinnerIdx;
    if (targetIdx === null) {
      if (tvState.scene === "winner" && Number.isInteger(tvState.winnerIndex)) {
        targetIdx = tvState.winnerIndex;
      } else if (Number.isInteger(tvState.announcedWinners[nom.id])) {
        targetIdx = tvState.announcedWinners[nom.id];
      } else {
        targetIdx = tvState.nomineeIndex;
      }
    }
    const targetNominee = nom.nominees[targetIdx];
    if (!targetNominee) return;

    if (!localResultsByNom[nom.id]) localResultsByNom[nom.id] = {};
    localResultsByNom[nom.id][targetNominee.id] = {
      votes: localResultsByNom[nom.id][targetNominee.id]?.votes ?? null,
      percent: parsed.percent,
      percentNum: parsed.percentNum
    };
    saveManualOverride(nom.id, targetNominee.id, localResultsByNom[nom.id][targetNominee.id]);
    send({
      type: "SET_RESULTS",
      resultsByNom: { [nom.id]: { [targetNominee.id]: localResultsByNom[nom.id][targetNominee.id] } }
    });
    inputManualPct.value = "";
    buzz(20);
    renderUI();
  });

  // ================= СТАРТ =================
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get("room");
  if (urlRoom) {
    connectToRoom(urlRoom);
  } else {
    connectScreen.classList.remove("hidden");
    const recent = localStorage.getItem(RECENT_ROOM_KEY);
    if (recent) {
      recentRoomWrap.classList.remove("hidden");
      btnUseRecentRoom.textContent = `Подключиться к недавней: ${recent}`;
    }
  }
});
