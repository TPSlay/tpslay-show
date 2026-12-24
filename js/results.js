/**
 * TPSLAY 2026 — Результаты голосования (проценты и голоса)
 * Вшитые итоги по всем 18 номинациям (18 проголосовавших) + опциональное обновление из Google Таблицы.
 */

const TPSResults = (() => {
  const SHEET_ID = "1biv4AMOYCzEohXYtN-_DbXchii3sNrZiAzMpAZrnsAs";
  const SHEET_GID = "2000751151";

  const EMBEDDED_ROWS = [
    ["1. Соня года", "Виктор Бакалёв", 8, "44.4%"],
    ["1. Соня года", "Бауржан Нурмашев", 5, "27.8%"],
    ["1. Соня года", "Дмитрий Стрельников", 3, "16.7%"],
    ["1. Соня года", "Алексей Бурыкин", 2, "11.1%"],

    ["2. Обжора года", "Кирилл Скрыпников", 9, "50.0%"],
    ["2. Обжора года", "Максим Рыжов", 5, "27.8%"],
    ["2. Обжора года", "Дмитрий Воропаев", 4, "22.2%"],
    ["2. Обжора года", "Марсель Хисамов", 0, "0.0%"],

    ["3. Пиздабол года", "Марсель Хисамов", 6, "33.3%"],
    ["3. Пиздабол года", "Дмитрий Воропаев", 5, "27.8%"],
    ["3. Пиздабол года", "Олег Мясников", 4, "22.2%"],
    ["3. Пиздабол года", "Максим Владимиров", 3, "16.7%"],

    ["4. Подлиза года", "Кирилл Дергач", 12, "66.7%"],
    ["4. Подлиза года", "Марсель Хисамов", 3, "16.7%"],
    ["4. Подлиза года", "Артур Абызов", 2, "11.1%"],
    ["4. Подлиза года", "Кирилл Скрыпников", 1, "5.6%"],

    ["5. Мажор года", "Максим Рыжов", 7, "38.9%"],
    ["5. Мажор года", "Бауржан Нурмашев", 4, "22.2%"],
    ["5. Мажор года", "Матвей Веснин", 4, "22.2%"],
    ["5. Мажор года", "Артур Абызов", 3, "16.7%"],

    ["6. Мразь года", "Данил Соколов", 7, "38.9%"],
    ["6. Мразь года", "Максим Владимиров", 5, "27.8%"],
    ["6. Мразь года", "Максим Рыжов", 4, "22.2%"],
    ["6. Мразь года", "Марсель Хисамов", 2, "11.1%"],

    ["7. Сплетник года", "Дмитрий Воропаев", 10, "55.6%"],
    ["7. Сплетник года", "Сергей Шахов", 4, "22.2%"],
    ["7. Сплетник года", "Марсель Хисамов", 3, "16.7%"],
    ["7. Сплетник года", "Данил Соколов", 1, "5.6%"],

    ["8. Стиляга года", "Кирилл Дергач", 8, "44.4%"],
    ["8. Стиляга года", "Виктор Бакалев", 5, "27.8%"],
    ["8. Стиляга года", "Артур Абызов", 3, "16.7%"],
    ["8. Стиляга года", "Сергей Шахов", 2, "11.1%"],

    ["9. Пара года", "Дмитрий Стрельников & Матвей Веснин", 10, "55.6%"],
    ["9. Пара года", "Максим Рыжов & Кирилл Скрыпников", 4, "22.2%"],
    ["9. Пара года", "Павел Штакин & Сергей Шахов", 3, "16.7%"],
    ["9. Пара года", "Дергач Кирилл & Максим Рыжов", 1, "5.6%"],

    ["10. Еблан года", "Алексей Бурыкин", 8, "44.4%"],
    ["10. Еблан года", "Максим Владимиров", 6, "33.3%"],
    ["10. Еблан года", "Бауржан Нурмашев", 4, "22.2%"],
    ["10. Еблан года", "Марсель Хисамов", 0, "0.0%"],

    ["11. Голос группы", "Матвей Веснин", 8, "44.4%"],
    ["11. Голос группы", "Кирилл Дергач", 4, "22.2%"],
    ["11. Голос группы", "Кирилл Скрыпников", 3, "16.7%"],
    ["11. Голос группы", "Дмитрий Стрельников", 3, "16.7%"],

    ["12. Гений года", "Павел Штакин", 9, "50.0%"],
    ["12. Гений года", "Максим Владимиров", 5, "27.8%"],
    ["12. Гений года", "Кирилл Дергач", 2, "11.1%"],
    ["12. Гений года", "Данил Соколов", 2, "11.1%"],

    ["13. Мем года", "Максим Владимиров", 8, "44.4%"],
    ["13. Мем года", "Матвей Веснин", 7, "38.9%"],
    ["13. Мем года", "Дмитрий Стрельников", 2, "11.1%"],
    ["13. Мем года", "Максим Николаев", 1, "5.6%"],

    ["14. Харизма года", "Матвей Веснин", 8, "44.4%"],
    ["14. Харизма года", "Максим Николаев", 5, "27.8%"],
    ["14. Харизма года", "Кирилл Дергач", 4, "22.2%"],
    ["14. Харизма года", "Максим Владимиров", 1, "5.6%"],

    ["15. Фотограф года", "Дмитрий Воропаев", 12, "66.7%"],
    ["15. Фотограф года", "Кирилл Скрыпников", 3, "16.7%"],
    ["15. Фотограф года", "Кирилл Дергач", 2, "11.1%"],
    ["15. Фотограф года", "Марсель Хисамов", 1, "5.6%"],

    ["16. Перевоплощение года", "Бауржан Нурмашев", 7, "38.9%"],
    ["16. Перевоплощение года", "Артур Абызов", 4, "22.2%"],
    ["16. Перевоплощение года", "Сергей Шахов", 4, "22.2%"],
    ["16. Перевоплощение года", "Алексей Бурыкин", 3, "16.7%"],

    ["17. Завоз года", "Дёмин Д.А. звонок с оператором МТС", 6, "33.3%"],
    ["17. Завоз года", "Пузо Борисова", 6, "33.3%"],
    ["17. Завоз года", "Чижов OG", 6, "33.3%"],
    ["17. Завоз года", "Бауржан с огнетушителем", 0, "0.0%"],

    ["18. TPS KING", "Дмитрий Воропаев", 8, "44.4%"],
    ["18. TPS KING", "Дмитрий Стрельников", 4, "22.2%"],
    ["18. TPS KING", "Абызов Артур", 3, "16.7%"],
    ["18. TPS KING", "Павел Штакин", 3, "16.7%"]
  ];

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

  function getEmbeddedResults() {
    if (typeof SHOW_NOMINATIONS === "undefined") return {};
    return mapRowsToResults(EMBEDDED_ROWS);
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
    getEmbeddedResults,
    fetchFromGoogleSheet,
    parsePercentValue
  };
})();
