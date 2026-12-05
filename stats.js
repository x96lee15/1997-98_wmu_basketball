// 1997–98 Western Michigan Broncos — Team & Player Statistics Page Logic

(function () {
  "use strict";

  const DATA = window.BRONCO_DATA;
  if (!DATA || !DATA.teamStats) return;

  const stats = DATA.teamStats;
  const players = stats.players.map(enrichPlayer);
  const team = enrichTeam(stats.teamTotals);
  const opp = enrichTeam(stats.oppTotals);

  const leadersGrid = document.getElementById("leaders-grid");
  const thead = document.getElementById("stats-thead");
  const tbody = document.getElementById("stats-tbody");
  const tfoot = document.getElementById("stats-tfoot");
  const modeTabs = Array.from(document.querySelectorAll("#stats-mode-tabs .filter-pill"));
  const compareBars = document.getElementById("compare-bars");
  const scoringStackBar = document.getElementById("scoring-stack-bar");
  const scoringBreakdownList = document.getElementById("scoring-breakdown-list");
  const scrollProgressFill = document.getElementById("scroll-progress-fill");
  const printBtn = document.getElementById("stats-print-btn");

  let activeMode = "perGame";
  let sortKey = "ppg";
  let sortDir = "desc";

  function enrichPlayer(p) {
    const g = p.gp || 1;
    return {
      ...p,
      ppg: p.pts / g,
      rpg: p.reb / g,
      apg: p.ast / g,
      spg: p.stl / g,
      bpg: p.blk / g,
      tpg: p.to / g,
      mpg: p.min / g,
      fgPct: p.fga > 0 ? p.fg / p.fga : 0,
      fg3Pct: p.fg3a > 0 ? p.fg3 / p.fg3a : 0,
      ftPct: p.fta > 0 ? p.ft / p.fta : 0,
      efgPct: p.fga > 0 ? (p.fg + 0.5 * p.fg3) / p.fga : 0,
      ato: p.to > 0 ? p.ast / p.to : p.ast
    };
  }

  function enrichTeam(t) {
    const g = t.gp || 29;
    return {
      ...t,
      ppg: t.pts / g,
      rpg: t.reb / g,
      apg: t.ast / g,
      spg: t.stl / g,
      bpg: t.blk / g,
      tpg: t.to / g,
      mpg: t.min / g,
      fgPct: t.fga > 0 ? t.fg / t.fga : 0,
      fg3Pct: t.fg3a > 0 ? t.fg3 / t.fg3a : 0,
      ftPct: t.fta > 0 ? t.ft / t.fta : 0,
      efgPct: t.fga > 0 ? (t.fg + 0.5 * t.fg3) / t.fga : 0,
      ato: t.to > 0 ? t.ast / t.to : 0
    };
  }

  function fmtPct(val, attempts) {
    if (attempts === 0) return "—";
    return (val * 100).toFixed(1) + "%";
  }

  function fmtDec(val) {
    return val.toFixed(1);
  }

  function fmtRatio(val) {
    return val.toFixed(2);
  }

  const COLUMNS = {
    perGame: [
      { key: "name", label: "Player", align: "left" },
      { key: "gp", label: "GP", fmt: (r) => r.gp },
      { key: "gs", label: "GS", fmt: (r) => (r.gs !== undefined ? r.gs : "—") },
      { key: "mpg", label: "MPG", fmt: (r) => fmtDec(r.mpg) },
      { key: "ppg", label: "PPG", fmt: (r) => fmtDec(r.ppg), highlight: true },
      { key: "rpg", label: "RPG", fmt: (r) => fmtDec(r.rpg) },
      { key: "apg", label: "APG", fmt: (r) => fmtDec(r.apg) },
      { key: "spg", label: "SPG", fmt: (r) => fmtDec(r.spg) },
      { key: "bpg", label: "BPG", fmt: (r) => fmtDec(r.bpg) },
      { key: "fgPct", label: "FG%", fmt: (r) => fmtPct(r.fgPct, r.fga) },
      { key: "fg3Pct", label: "3P%", fmt: (r) => fmtPct(r.fg3Pct, r.fg3a) },
      { key: "ftPct", label: "FT%", fmt: (r) => fmtPct(r.ftPct, r.fta) }
    ],
    totals: [
      { key: "name", label: "Player", align: "left" },
      { key: "gp", label: "GP", fmt: (r) => r.gp },
      { key: "min", label: "MIN", fmt: (r) => r.min.toLocaleString() },
      { key: "pts", label: "PTS", fmt: (r) => r.pts.toLocaleString(), highlight: true },
      { key: "off", label: "OREB", fmt: (r) => r.off },
      { key: "def", label: "DREB", fmt: (r) => r.def },
      { key: "reb", label: "REB", fmt: (r) => r.reb.toLocaleString() },
      { key: "ast", label: "AST", fmt: (r) => r.ast },
      { key: "stl", label: "STL", fmt: (r) => r.stl },
      { key: "blk", label: "BLK", fmt: (r) => r.blk },
      { key: "to", label: "TO", fmt: (r) => r.to },
      { key: "pf", label: "PF", fmt: (r) => r.pf }
    ],
    shooting: [
      { key: "name", label: "Player", align: "left" },
      { key: "gp", label: "GP", fmt: (r) => r.gp },
      { key: "fg", label: "FGM–A", fmt: (r) => `${r.fg}–${r.fga}` },
      { key: "fgPct", label: "FG%", fmt: (r) => fmtPct(r.fgPct, r.fga), highlight: true },
      { key: "fg3", label: "3PM–A", fmt: (r) => `${r.fg3}–${r.fg3a}` },
      { key: "fg3Pct", label: "3P%", fmt: (r) => fmtPct(r.fg3Pct, r.fg3a), highlight: true },
      { key: "ft", label: "FTM–A", fmt: (r) => `${r.ft}–${r.fta}` },
      { key: "ftPct", label: "FT%", fmt: (r) => fmtPct(r.ftPct, r.fta) },
      { key: "efgPct", label: "eFG%", fmt: (r) => fmtPct(r.efgPct, r.fga) },
      { key: "ato", label: "A/TO", fmt: (r) => (r.to > 0 ? fmtRatio(r.ato) : "—") },
      { key: "pts", label: "PTS", fmt: (r) => r.pts.toLocaleString() }
    ]
  };

  function renderLeaders() {
    const cards = [
      {
        category: "SCORING LEADER",
        value: "21.6 PPG",
        name: "Saddi Washington",
        detail: "626 pts • 208 FG • 153–189 FT (.810)"
      },
      {
        category: "3-POINT LEADER",
        value: "84 3PM",
        name: "Rashod Johnson",
        detail: "84–194 from deep (.433) • 19.1 PPG"
      },
      {
        category: "REBOUNDING & BLOCKS",
        value: "7.5 RPG",
        name: "Shaun Jackson",
        detail: "218 reb (84 off) • 27 blk • .548 FG%"
      },
      {
        category: "ASSISTS LEADER",
        value: "5.7 APG",
        name: "Jason Kimbrough",
        detail: "166 ast • 2.68 A/TO ratio • 51 steals"
      },
      {
        category: "FREE-THROW LEADER",
        value: "93.3% FT",
        name: "Kylo “Lo” Jones",
        detail: "28–30 at the stripe • .420 3P% as a freshman"
      }
    ];

    leadersGrid.innerHTML = cards
      .map(
        (c) => `
          <article class="leader-card">
            <span class="leader-cat">${c.category}</span>
            <div class="leader-val">${c.value}</div>
            <h3 class="leader-name">${c.name}</h3>
            <p class="leader-detail">${c.detail}</p>
          </article>
        `
      )
      .join("");
  }

  function renderTable() {
    const cols = COLUMNS[activeMode];

    // Ensure active sortKey exists in current mode
    if (!cols.some((c) => c.key === sortKey)) {
      sortKey = activeMode === "shooting" ? "fg3Pct" : activeMode === "totals" ? "pts" : "ppg";
      sortDir = "desc";
    }

    // Header
    thead.innerHTML = `
      <tr>
        ${cols
          .map((col) => {
            const isSorted = col.key === sortKey;
            const arrow = isSorted ? (sortDir === "desc" ? " ↓" : " ↑") : "";
            const cls = `${col.align === "left" ? "col-player" : "col-num"}${isSorted ? " is-sorted" : ""}`;
            return `<th scope="col" class="${cls}"><button type="button" class="sort-btn" data-sort="${col.key}">${col.label}${arrow}</button></th>`;
          })
          .join("")}
      </tr>
    `;

    // Sort players
    const sorted = [...players].sort((a, b) => {
      if (sortKey === "name") {
        return sortDir === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      const diff = (a[sortKey] ?? 0) - (b[sortKey] ?? 0);
      if (diff !== 0) return sortDir === "desc" ? -diff : diff;
      return b.pts - a.pts;
    });

    // Body
    tbody.innerHTML = sorted
      .map(
        (p) => `
          <tr>
            ${cols
              .map((col) => {
                if (col.key === "name") {
                  return `
                    <td class="col-player">
                      <span class="jersey-num">#${p.num}</span>
                      <span class="stat-player-name">${p.name}</span>
                      <span class="stat-player-meta">${p.cls} • ${p.pos}</span>
                    </td>
                  `;
                }
                const cls = `col-num${col.highlight ? " col-hi" : ""}${col.key === sortKey ? " col-sorted" : ""}`;
                return `<td class="${cls}">${col.fmt(p)}</td>`;
              })
              .join("")}
          </tr>
        `
      )
      .join("");

    // Footer (Team Totals + Opponents)
    const teamRow = `
      <tr class="totals-row totals-wmu">
        ${cols
          .map((col) => {
            if (col.key === "name") {
              return `<td class="col-player"><strong>Western Michigan Totals</strong></td>`;
            }
            const val = col.key === "mpg" ? "200.9" : col.fmt(team);
            return `<td class="col-num${col.highlight ? " col-hi" : ""}"><strong>${val}</strong></td>`;
          })
          .join("")}
      </tr>
    `;

    const oppRow = `
      <tr class="totals-row totals-opp">
        ${cols
          .map((col) => {
            if (col.key === "name") {
              return `<td class="col-player">Opponents</td>`;
            }
            const val = col.key === "mpg" ? "200.9" : col.fmt(opp);
            return `<td class="col-num">${val}</td>`;
          })
          .join("")}
      </tr>
    `;

    tfoot.innerHTML = teamRow + oppRow;

    // Bind sort clicks
    thead.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) {
          sortDir = sortDir === "desc" ? "asc" : "desc";
        } else {
          sortKey = key;
          sortDir = key === "name" ? "asc" : "desc";
        }
        renderTable();
      });
    });
  }

  function renderComparisonBars() {
    const metrics = [
      { label: "Points / Game", wmu: team.ppg, opp: opp.ppg, max: 90, fmt: (v) => v.toFixed(1), edge: "higher" },
      { label: "Field Goal %", wmu: team.fgPct * 100, opp: opp.fgPct * 100, max: 60, fmt: (v) => v.toFixed(1) + "%", edge: "higher" },
      { label: "3-Point %", wmu: team.fg3Pct * 100, opp: opp.fg3Pct * 100, max: 50, fmt: (v) => v.toFixed(1) + "%", edge: "higher" },
      { label: "Free Throw %", wmu: team.ftPct * 100, opp: opp.ftPct * 100, max: 100, fmt: (v) => v.toFixed(1) + "%", edge: "higher" },
      { label: "Assists / Game", wmu: team.apg, opp: opp.apg, max: 20, fmt: (v) => v.toFixed(1), edge: "higher" },
      { label: "Steals / Game", wmu: team.spg, opp: opp.spg, max: 12, fmt: (v) => v.toFixed(1), edge: "higher" },
      { label: "Turnovers / Game (lower better)", wmu: team.tpg, opp: opp.tpg, max: 24, fmt: (v) => v.toFixed(1), edge: "lower" },
      { label: "Rebounds / Game", wmu: team.rpg, opp: opp.rpg, max: 44, fmt: (v) => v.toFixed(1), edge: "higher" }
    ];

    compareBars.innerHTML = metrics
      .map((m) => {
        const wmuPct = Math.min(100, (m.wmu / m.max) * 100).toFixed(1);
        const oppPct = Math.min(100, (m.opp / m.max) * 100).toFixed(1);
        const wmuAdvantage = m.edge === "higher" ? m.wmu > m.opp : m.wmu < m.opp;
        return `
          <div class="compare-row">
            <div class="compare-row-head">
              <span class="compare-label">${m.label}</span>
              <span class="compare-vals">
                <strong class="${wmuAdvantage ? "val-advantage" : ""}">${m.fmt(m.wmu)}</strong>
                <span class="val-vs">vs</span>
                <span>${m.fmt(m.opp)}</span>
              </span>
            </div>
            <div class="compare-track-pair">
              <div class="compare-track"><div class="compare-fill fill-wmu" style="width:${wmuPct}%"></div></div>
              <div class="compare-track"><div class="compare-fill fill-opp" style="width:${oppPct}%"></div></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderScoringShare() {
    const totalPts = team.pts;
    const topFiveNames = [
      "Saddi Washington",
      "Rashod Johnson",
      "Jason Kimbrough",
      "Shaun Jackson",
      "Isaac Bullock"
    ];
    const colors = ["#331F15", "#D4A024", "#6B442E", "#F1C44F", "#9E6E24", "#B9A99A"];

    const slices = topFiveNames.map((name, idx) => {
      const p = players.find((x) => x.name === name);
      return {
        label: p.name,
        pts: p.pts,
        pct: (p.pts / totalPts) * 100,
        color: colors[idx]
      };
    });

    const topPts = slices.reduce((sum, s) => sum + s.pts, 0);
    const benchPts = totalPts - topPts;
    slices.push({
      label: "Rest of Roster (7 players)",
      pts: benchPts,
      pct: (benchPts / totalPts) * 100,
      color: colors[5]
    });

    scoringStackBar.innerHTML = slices
      .map(
        (s) =>
          `<div class="stack-seg" style="width:${s.pct.toFixed(2)}%;background:${s.color}" title="${s.label}: ${s.pts} pts (${s.pct.toFixed(1)}%)"></div>`
      )
      .join("");

    scoringBreakdownList.innerHTML = slices
      .map(
        (s) => `
          <li class="scoring-item">
            <span class="scoring-name">
              <i class="legend-swatch" style="background:${s.color}"></i>
              ${s.label}
            </span>
            <span class="scoring-nums">
              <strong>${s.pts} pts</strong>
              <span class="scoring-pct">${s.pct.toFixed(1)}%</span>
            </span>
          </li>
        `
      )
      .join("");
  }

  function updateScrollProgress() {
    if (!scrollProgressFill) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgressFill.style.width = `${pct}%`;
  }

  modeTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeMode = btn.dataset.mode;
      modeTabs.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-selected", String(isSelected));
      });
      renderTable();
    });
  });

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });

  renderLeaders();
  renderTable();
  renderComparisonBars();
  renderScoringShare();
  updateScrollProgress();
})();
