// 1997–98 Western Michigan Broncos — Schedule & Results Page Logic

(function () {
  "use strict";

  const DATA = window.BRONCO_DATA;
  if (!DATA || !Array.isArray(DATA.schedule)) return;

  const games = DATA.schedule;
  const groupsContainer = document.getElementById("schedule-groups");
  const filterButtons = Array.from(document.querySelectorAll("#schedule-filters .filter-pill"));
  const filterSummary = document.getElementById("filter-summary");
  const standingsBody = document.getElementById("standings-body");
  const pressGrid = document.getElementById("press-archives-grid");
  const scrollProgressFill = document.getElementById("scroll-progress-fill");
  const printBtn = document.getElementById("schedule-print-btn");

  const FILTERS = {
    all: () => true,
    mac: (g) => g.phase === "mac",
    home: (g) => g.site === "H",
    road: (g) => g.site === "A" || g.site === "N",
    postseason: (g) => g.phase === "mac-tourney" || g.phase === "ncaa",
    tourneyOpp: (g) => Boolean(g.oppPostseason),
    poem: (g) => Boolean(g.stanzaId)
  };

  let activeFilter = "all";

  function updateFilterCounts() {
    Object.keys(FILTERS).forEach((key) => {
      const el = document.getElementById(`count-${key}`);
      if (el) {
        el.textContent = games.filter(FILTERS[key]).length;
      }
    });
  }

  function sitePrefix(site) {
    if (site === "A") return "@";
    if (site === "N") return "vs.";
    return "vs.";
  }

  function siteBadgeText(site) {
    if (site === "H") return "HOME";
    if (site === "A") return "AWAY";
    return "NEUTRAL";
  }

  function formatMargin(wmu, opp) {
    const diff = wmu - opp;
    return diff > 0 ? `+${diff}` : `${diff}`;
  }

  function computeSplit(list) {
    const wins = list.filter((g) => g.result === "W").length;
    const losses = list.length - wins;
    const totalFor = list.reduce((sum, g) => sum + g.wmu, 0);
    const totalAgainst = list.reduce((sum, g) => sum + g.opp, 0);
    const ppg = list.length ? (totalFor / list.length).toFixed(1) : "0.0";
    const oppg = list.length ? (totalAgainst / list.length).toFixed(1) : "0.0";
    return { wins, losses, ppg, oppg, count: list.length };
  }

  function renderSummary(list) {
    const stats = computeSplit(list);
    filterSummary.innerHTML = `
      <span class="summary-chip"><strong>${stats.wins}–${stats.losses}</strong> Record (${stats.count} ${stats.count === 1 ? "game" : "games"})</span>
      <span class="summary-sep" aria-hidden="true">•</span>
      <span class="summary-chip"><strong>${stats.ppg}</strong> PPG</span>
      <span class="summary-sep" aria-hidden="true">•</span>
      <span class="summary-chip"><strong>${stats.oppg}</strong> Opp PPG</span>
    `;
  }

  function buildGameRow(game) {
    const isWin = game.result === "W";
    const rowClass = `game-row ${isWin ? "is-win" : "is-loss"}${game.phase === "ncaa" ? " is-ncaa" : ""}`;
    const highScore = Math.max(game.wmu, game.opp);
    const lowScore = Math.min(game.wmu, game.opp);
    const scoreText = `${highScore}–${lowScore}${game.ot ? ` (${game.ot})` : ""}`;
    const marginText = formatMargin(game.wmu, game.opp);
    const recordLine = game.confRecord
      ? `${game.record} <span class="conf-rec">(${game.confRecord} MAC)</span>`
      : game.record;

    let poemLinks = "";
    if (game.replayLink) {
      poemLinks = `
        <div class="poem-links-stack">
          <a href="index.html#${game.stanzaId}" class="poem-link-chip">${game.stanzaLabel} →</a>
          <a href="${game.replayLink}" class="poem-link-chip poem-link-gold">Replay 75–72 →</a>
        </div>
      `;
    } else if (game.stanzaId) {
      poemLinks = `<a href="index.html#${game.stanzaId}" class="poem-link-chip">${game.stanzaLabel} →</a>`;
    } else {
      poemLinks = `<span class="poem-link-muted">—</span>`;
    }

    const oppMetaHtml = game.oppMeta
      ? `<span class="opp-meta-tag">${game.oppMeta}</span>`
      : "";

    const postseasonHtml = game.oppPostseason
      ? `<span class="postseason-tag postseason-${game.oppPostseason.toLowerCase()}" title="1998 ${game.oppPostseason} Tournament participant">${game.oppPostseason}</span>`
      : "";

    const noteHtml = game.note
      ? `<p class="game-note">${game.note}</p>`
      : "";

    const articlesHtml =
      Array.isArray(game.articles) && game.articles.length > 0
        ? `<div class="game-articles">${game.articles
            .map(
              (a) =>
                `<a href="${a.url}" target="_blank" rel="noopener noreferrer" class="archive-chip"><span aria-hidden="true">↗</span> ${a.label}</a>`
            )
            .join("")}</div>`
        : "";

    return `
      <tr class="${rowClass}">
        <td class="col-date" data-label="Date">
          <span class="game-num">#${game.num}</span>
          <span class="game-date">${game.date}</span>
        </td>
        <td class="col-opponent" data-label="Opponent">
          <div class="opp-line">
            <span class="site-pill site-${game.site.toLowerCase()}">${siteBadgeText(game.site)}</span>
            <span class="site-prefix">${sitePrefix(game.site)}</span>
            <span class="opp-name">${game.opponent}</span>
            ${postseasonHtml}
            ${oppMetaHtml}
          </div>
          <div class="venue-line">${game.venue} • ${game.city}</div>
          ${noteHtml}
          ${articlesHtml}
        </td>
        <td class="col-comp" data-label="Type">
          <span class="comp-tag phase-${game.phase}">${game.label}</span>
        </td>
        <td class="col-result" data-label="Result">
          <div class="result-cluster">
            <span class="res-badge ${isWin ? "res-w" : "res-l"}">${game.result}</span>
            <span class="res-score">${scoreText}</span>
            <span class="res-margin ${isWin ? "margin-pos" : "margin-neg"}">${marginText}</span>
          </div>
        </td>
        <td class="col-record" data-label="Record">
          <span class="rec-val">${recordLine}</span>
        </td>
        <td class="col-poem" data-label="In Poem">
          ${poemLinks}
        </td>
      </tr>
    `;
  }

  function renderSchedule() {
    const filtered = games.filter(FILTERS[activeFilter]);
    renderSummary(filtered);

    const sections = [
      {
        id: "regular-season",
        eyebrow: "NOVEMBER 1997 – FEBRUARY 1998",
        title: "Regular Season",
        items: filtered.filter((g) => g.phase === "nonconf" || g.phase === "mac")
      },
      {
        id: "mac-tournament",
        eyebrow: "FEBRUARY 28, 1998 • UNIVERSITY ARENA",
        title: "MAC Tournament",
        items: filtered.filter((g) => g.phase === "mac-tourney")
      },
      {
        id: "ncaa-tournament",
        eyebrow: "MARCH 13–15, 1998 • UNITED CENTER, CHICAGO",
        title: "NCAA Tournament (Midwest Region • #11 Seed)",
        items: filtered.filter((g) => g.phase === "ncaa")
      }
    ].filter((sec) => sec.items.length > 0);

    groupsContainer.innerHTML = sections
      .map((sec) => {
        const split = computeSplit(sec.items);
        return `
          <section class="schedule-group" aria-labelledby="group-${sec.id}">
            <div class="schedule-group-head">
              <div>
                <p class="section-eyebrow">${sec.eyebrow}</p>
                <h2 class="schedule-group-title" id="group-${sec.id}">${sec.title}</h2>
              </div>
              <span class="group-record-pill">${split.wins}–${split.losses}</span>
            </div>
            <div class="schedule-table-wrap">
              <table class="schedule-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Opponent &amp; Venue</th>
                    <th scope="col">Competition</th>
                    <th scope="col">Result</th>
                    <th scope="col">Record</th>
                    <th scope="col">Poem</th>
                  </tr>
                </thead>
                <tbody>
                  ${sec.items.map(buildGameRow).join("")}
                </tbody>
              </table>
            </div>
          </section>
        `;
      })
      .join("");
  }

  function renderStandings() {
    if (!standingsBody || !Array.isArray(DATA.macWestStandings)) return;
    standingsBody.innerHTML = DATA.macWestStandings
      .map(
        (row) => `
          <tr class="${row.highlight ? "standings-wmu" : ""}">
            <td>
              ${row.highlight ? '<img src="assets/wmu-logo-1997.png" alt="" class="standings-logo" />' : ""}
              <strong>${row.team}</strong>
              ${row.postseason ? `<span class="postseason-tag postseason-${row.postseason.toLowerCase()}" title="1998 ${row.postseason} Tournament participant">${row.postseason}</span>` : ""}
            </td>
            <td class="num-col">${row.conf}</td>
            <td class="num-col">${row.overall}</td>
            <td class="standings-note">${row.note || "—"}</td>
          </tr>
        `
      )
      .join("");
  }

  function renderPressArchives() {
    if (!pressGrid || !Array.isArray(DATA.pressArchives)) return;
    pressGrid.innerHTML = DATA.pressArchives
      .map(
        (item) => `
          <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="press-card">
            <div class="press-card-top">
              <span class="press-outlet">${item.outlet}</span>
              <span class="press-badge">${item.badge}</span>
            </div>
            <h3 class="press-title">${item.title}</h3>
            <p class="press-summary">${item.summary}</p>
            <div class="press-card-foot">
              <span class="press-date">${item.date}</span>
              <span class="press-cta">Read Article ↗</span>
            </div>
          </a>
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

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-selected", String(isSelected));
      });
      renderSchedule();
    });
  });

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });

  updateFilterCounts();
  renderSchedule();
  renderStandings();
  renderPressArchives();
  updateScrollProgress();
})();
