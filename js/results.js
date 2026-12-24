/**
 * TPSLAY 2026 — Загрузка результатов голосования (проценты и голоса)
 * Источник: Google Таблица (лист Live Results, gid=2000751151)
 * Работает автоматически через JSONP, если таблица открыта по ссылке («Все, у кого есть ссылка — Читатель»).
 */

const TPSResults = (() => {
  const SHEET_ID = "1biv4AMOYCzEohXYtN-_DbXchii3sNrZiAzMpAZrnsAs";
  const SHEET_GID = "2000751151";

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[^a-zа-я0-9\s&]/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parsePercentValue(raw, formatted) {
    const text = String(formatted || raw || "").trim();
    if (text.includes("%")) {
      const n = parseFloat(text.replace(",", ".").replace("%", "").trim());
      if (Number.isFinite(n)) {
        const clean = Number.isInteger(n) ? `${n}%` : `${n.toFixed(1)}%`;
        return { percent: clean, percentNum: n };
      }
    }
    const num = typeof raw === "number" ? raw : parseFloat(String(raw || "").replace(",", "."));
    if (Number.isFinite(num)) {
      // Google Sheets хранит проценты как доли 0..1 (например 0.467 -> 46.7%)
      const pct = num <= 1.0001 && num >= 0 && text !== "1" ? num * 100 : num;
      const rounded = Math.round(pct * 10) / 10;
      const clean = Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
      return { percent: clean, percentNum: rounded };
    }
    return null;
  }

  function findNominationMatch(nomCellText) {
    const raw = String(nomCellText || "").trim();
    if (!raw) return null;
    const numMatch = raw.match(/^(\d+)\s*\./);
    if (numMatch) {
      const id = Number(numMatch[1]);
      const byId = SHOW_NOMINATIONS.find((n) => n.id === id);
      if (byId) return byId;
    }
    const norm = normalizeText(raw.replace(/^\d+\s*\./, ""));
    return SHOW_NOMINATIONS.find((n) => normalizeText(n.title) === norm) || null;
  }

  function findNomineeMatch(nomination, candName) {
    const normCand = normalizeText(candName);
    if (!normCand) return null;
    const exact = nomination.nominees.find((n) => normalizeText(n.name) === normCand);
    if (exact) return exact;
    // Фолбэк: сравнение по фамилии / первому совпадению слов (на случай разного порядка Имя/Фамилия)
    const candTokens = normCand.split(" ").filter((t) => t.length > 2);
    return (
      nomination.nominees.find((n) => {
        const nTokens = normalizeText(n.name).split(" ").filter((t) => t.length > 2);
        return candTokens.length > 0 && candTokens.every((t) => nTokens.includes(t));
      }) || null
    );
  }

  function mapRowsToResults(rows) {
    const byNom = {};
    for (const row of rows) {
      if (!row || row.length < 4) continue;
      const nomText = row[0]?.v ?? row[0];
      const candText = row[1]?.v ?? row[1];
      const votesRaw = row[2]?.v ?? row[2];
      const pctRaw = row[3]?.v ?? row[3];
      const pctFmt = row[3]?.f ?? "";

      if (!nomText || !candText) continue;
      if (normalizeText(nomText) === "номинация") continue;

      const nom = findNominationMatch(nomText);
      if (!nom) continue;
      const nominee = findNomineeMatch(nom, candText);
      if (!nominee) continue;

      const parsedPct = parsePercentValue(pctRaw, pctFmt);
      if (!parsedPct) continue;

      const votes = Number.isFinite(Number(votesRaw)) ? Number(votesRaw) : null;
      if (!byNom[nom.id]) byNom[nom.id] = {};
      byNom[nom.id][nominee.id] = {
        votes,
        percent: parsedPct.percent,
        percentNum: parsedPct.percentNum
      };
    }
    return byNom;
  }

  function fetchViaGvizJsonp(timeoutMs = 7000) {
    return new Promise((resolve, reject) => {
      const cbName = `__tpsGvizCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const script = document.createElement("script");
      let finished = false;

      const cleanup = () => {
        finished = true;
        delete window[cbName];
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timer = setTimeout(() => {
        if (finished) return;
        cleanup();
        reject(new Error("SHEET_TIMEOUT_OR_PRIVATE"));
      }, timeoutMs);

      window[cbName] = (payload) => {
        if (finished) return;
        clearTimeout(timer);
        cleanup();
        if (!payload || payload.status === "error" || !payload.table?.rows) {
          reject(new Error("SHEET_ACCESS_DENIED"));
          return;
        }
        const rows = payload.table.rows.map((r) => r.c || []);
        resolve(mapRowsToResults(rows));
      };

      script.onerror = () => {
        if (finished) return;
        clearTimeout(timer);
        cleanup();
        reject(new Error("SHEET_BLOCKED_OR_PRIVATE"));
      };

      const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?gid=${SHEET_GID}&tqx=${encodeURIComponent(
        `out:json;responseHandler:${cbName}`
      )}&_=${Date.now()}`;
      script.src = url;
      document.head.appendChild(script);
    });
  }

  async function fetchFromGoogleSheet() {
    try {
      const resultsByNom = await fetchViaGvizJsonp();
      const count = Object.keys(resultsByNom).length;
      if (count === 0) {
        return { ok: false, reason: "EMPTY_OR_NO_MATCH", resultsByNom: {} };
      }
      return { ok: true, resultsByNom, nominationsLoaded: count };
    } catch (err) {
      return { ok: false, reason: err?.message || "FETCH_FAILED", resultsByNom: {} };
    }
  }

  return {
    SHEET_ID,
    SHEET_GID,
    fetchFromGoogleSheet,
    parsePercentValue
  };
})();
