(() => {
  "use strict";

  const DATA = window.BRONCO_DATA;
  if (!DATA) return;

  // DOM References
  const poemContainer = document.getElementById("poem-container");
  const jumpBar = document.getElementById("stanza-jump-bar");
  const rosterGrid = document.getElementById("roster-grid");
  const whereNowGrid = document.getElementById("where-now-grid");
  const whereNowFilterBtns = Array.from(document.querySelectorAll("#where-now-filters .filter-pill"));
  const scrollProgressFill = document.getElementById("scroll-progress-fill");

  // Scoreboard refs
  const sbCounter = document.getElementById("sb-counter");
  const sbAway = document.getElementById("sb-away");
  const sbAwayScore = document.getElementById("sb-away-score");
  const sbHome = document.getElementById("sb-home");
  const sbHomeScore = document.getElementById("sb-home-score");
  const sbStatus = document.getElementById("sb-status");
  const sbDate = document.getElementById("sb-date");
  const sbVenue = document.getElementById("sb-venue");

  // Lore refs (desktop + mobile drawer)
  const loreTag = document.getElementById("lore-tag");
  const loreStat = document.getElementById("lore-stat");
  const loreTitle = document.getElementById("lore-title");
  const loreBody = document.getElementById("lore-body");
  const loreArticles = document.getElementById("lore-articles");
  const loreNavHint = document.getElementById("lore-nav-hint");
  const loreCycleBtn = document.getElementById("lore-cycle-btn");

  const mobileDrawer = document.getElementById("mobile-lore-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.getElementById("drawer-close");
  const drawerTag = document.getElementById("drawer-tag");
  const drawerTitle = document.getElementById("drawer-title");
  const drawerStat = document.getElementById("drawer-stat");
  const drawerBody = document.getElementById("drawer-body");
  const drawerArticles = document.getElementById("drawer-articles");

  // Navigation & action buttons
  const toggleLoreBtn = document.getElementById("toggle-lore-btn");
  const navListenBtn = document.getElementById("nav-listen-btn");
  const navListenLabel = document.getElementById("nav-listen-label");
  const heroListenBtn = document.getElementById("hero-listen-btn");
  const printBtn = document.getElementById("print-btn");
  const printPlateBtn = document.getElementById("print-plate-btn");
  const copyPoemBtn = document.getElementById("copy-poem-btn");
  const toastEl = document.getElementById("toast");

  // Broadcast player refs
  const bcState = document.getElementById("bc-state");
  const bcPlayPause = document.getElementById("bc-play-pause");
  const bcPlayIcon = document.getElementById("bc-play-icon");
  const bcPlayText = document.getElementById("bc-play-text");
  const bcPrev = document.getElementById("bc-prev");
  const bcNext = document.getElementById("bc-next");
  const bcSpeed = document.getElementById("bc-speed");
  const bcCaption = document.getElementById("bc-caption");

  // United Center shot chart refs
  const shotMarkersLayer = document.getElementById("shot-markers-layer");
  const shotArcPath = document.getElementById("shot-arc-path");
  const threeCounter = document.getElementById("three-counter");
  const shotCallKicker = document.getElementById("shot-call-kicker");
  const shotCallTitle = document.getElementById("shot-call-title");
  const shotCallDesc = document.getElementById("shot-call-desc");
  const shotTimePill = document.getElementById("shot-time-pill");
  const shotScorePill = document.getElementById("shot-score-pill");
  const replayThreesBtn = document.getElementById("replay-threes-btn");
  const soundHornBtn = document.getElementById("sound-horn-btn");
  const ucFinalBug = document.getElementById("uc-final-bug");
  const ucWmuPts = document.getElementById("uc-wmu-pts");
  const ucClemPts = document.getElementById("uc-clem-pts");
  const ucClockLabel = document.getElementById("uc-clock-label");

  // State
  const loreKeys = Object.keys(DATA.lore);
  let activeStanzaIdx = 0;
  let selectedLoreKey = null;
  let userLockedLore = false;
  let loreNotesEnabled = true;

  // Speech state
  const speeds = [0.9, 1.0, 1.15];
  let speedIdx = 1;
  let isSpeaking = false;
  let speakingStanzaIdx = 0;

  // Shot chart state
  const madeShots = new Set();
  let replayTimer = null;

  /* ========================================================================
     1. Render Poem Stanzas, Jump Bar & Bronco Roll Call
     ======================================================================== */
  function renderPoem() {
    poemContainer.innerHTML = "";
    jumpBar.innerHTML = "";

    DATA.stanzas.forEach((stanza, sIdx) => {
      // Jump button in top bar
      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "jump-dot" + (sIdx === 0 ? " active" : "");
      jumpBtn.textContent = stanza.numeral;
      jumpBtn.title = `Stanza ${stanza.numeral}: ${stanza.chapter}`;
      jumpBtn.dataset.stanzaIndex = String(sIdx);
      jumpBtn.addEventListener("click", () => {
        const card = document.getElementById(stanza.id);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      jumpBar.appendChild(jumpBtn);

      // Stanza card
      const section = document.createElement("section");
      section.className = "stanza-card" + (stanza.isFinale ? " is-finale" : "") + (sIdx === 0 ? " is-active" : "");
      section.id = stanza.id;
      section.dataset.stanzaIndex = String(sIdx);

      const header = document.createElement("div");
      header.className = "stanza-header";

      const idGroup = document.createElement("div");
      idGroup.className = "stanza-id-group";

      const numeral = document.createElement("span");
      numeral.className = "stanza-numeral";
      numeral.textContent = stanza.numeral;

      const chapter = document.createElement("h3");
      chapter.className = "stanza-chapter";
      chapter.textContent = stanza.chapter;

      idGroup.append(numeral, chapter);

      const dateChip = document.createElement("span");
      dateChip.className = "stanza-date-chip";
      dateChip.textContent = stanza.date;

      header.append(idGroup, dateChip);
      section.appendChild(header);

      const linesWrap = document.createElement("div");
      linesWrap.className = "stanza-lines";

      stanza.lines.forEach((segments) => {
        const p = document.createElement("p");
        p.className = "poem-line";
        if (segments.some((seg) => seg.isHighlightLine)) {
          p.classList.add("is-climax-line");
        }

        segments.forEach((seg) => {
          if (seg.loreId && DATA.lore[seg.loreId]) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "lore-trigger";
            btn.dataset.loreId = seg.loreId;
            btn.textContent = seg.text;
            btn.setAttribute("aria-label", `${seg.text} — open historical courtside note`);
            btn.addEventListener("click", () => selectLore(seg.loreId, true));
            p.appendChild(btn);
          } else {
            p.appendChild(document.createTextNode(seg.text));
          }
        });

        linesWrap.appendChild(p);
      });

      section.appendChild(linesWrap);
      poemContainer.appendChild(section);
    });
  }

  function renderRoster() {
    rosterGrid.innerHTML = "";
    DATA.roster.forEach((member) => {
      const card = document.createElement("article");
      card.className = "player-card";
      card.innerHTML = `
        <span class="player-role">${escapeHtml(member.role)}</span>
        <h3 class="player-name">${escapeHtml(member.name)}</h3>
        <p class="player-quote">${escapeHtml(member.quote)}</p>
        <p class="player-note">${escapeHtml(member.note)}</p>
      `;
      rosterGrid.appendChild(card);
    });
  }

  function renderWhereAreTheyNow(category = "all") {
    if (!whereNowGrid || !Array.isArray(DATA.whereAreTheyNow)) return;
    const list =
      category === "all"
        ? DATA.whereAreTheyNow
        : DATA.whereAreTheyNow.filter((p) => p.category === category);

    whereNowGrid.innerHTML = list
      .map(
        (person) => `
          <article class="where-card where-cat-${escapeHtml(person.category)}">
            <div class="where-card-top">
              <span class="where-status-tag">${escapeHtml(person.statusTag)}</span>
              <span class="where-location">${escapeHtml(person.location)}</span>
            </div>
            <h3 class="where-name">${escapeHtml(person.name)}</h3>
            <p class="where-era">${escapeHtml(person.eraRole)}</p>
            <p class="where-headline">${escapeHtml(person.headline)}</p>
            <p class="where-summary">${escapeHtml(person.summary)}</p>
          </article>
        `
      )
      .join("");
  }

  whereNowFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat || "all";
      whereNowFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderWhereAreTheyNow(cat);
    });
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     2. Scoreboard & Lore Inspector Synchronization
     ======================================================================== */
  function updateScoreboard(idx) {
    const stanza = DATA.stanzas[idx];
    if (!stanza) return;
    activeStanzaIdx = idx;

    // Update active stanza cards & jump dots
    document.querySelectorAll(".stanza-card").forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
    });
    document.querySelectorAll(".jump-dot").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });

    sbCounter.textContent = `STANZA ${stanza.numeral} / VIII`;
    sbAway.textContent = stanza.scoreboard.away;
    sbHome.textContent = stanza.scoreboard.home;
    sbStatus.textContent = stanza.scoreboard.status;
    sbDate.textContent = stanza.date;
    sbVenue.textContent = stanza.venue;

    if (sbAwayScore.textContent !== stanza.scoreboard.awayScore || sbHomeScore.textContent !== stanza.scoreboard.homeScore) {
      sbAwayScore.textContent = stanza.scoreboard.awayScore;
      sbHomeScore.textContent = stanza.scoreboard.homeScore;
      sbAwayScore.classList.add("flash");
      sbHomeScore.classList.add("flash");
      setTimeout(() => {
        sbAwayScore.classList.remove("flash");
        sbHomeScore.classList.remove("flash");
      }, 240);
    }

    // Auto-sync the sidebar lore card to the first lore entry in this stanza unless user clicked a note recently
    if (!userLockedLore) {
      const firstLore = findFirstLoreInStanza(stanza);
      if (firstLore) {
        renderLoreCard(firstLore, `Synced to Stanza ${stanza.numeral}`);
      }
    }
  }

  function findFirstLoreInStanza(stanza) {
    for (const segments of stanza.lines) {
      for (const seg of segments) {
        if (seg.loreId && DATA.lore[seg.loreId]) return seg.loreId;
      }
    }
    return null;
  }

  function renderLoreArticles(container, articles) {
    if (!container) return;
    if (!Array.isArray(articles) || articles.length === 0) {
      container.innerHTML = "";
      container.hidden = true;
      return;
    }
    container.innerHTML = articles
      .map(
        (a) =>
          `<a href="${a.url}" target="_blank" rel="noopener noreferrer" class="archive-chip"><span aria-hidden="true">↗</span> ${a.label}</a>`
      )
      .join("");
    container.hidden = false;
  }

  function renderLoreCard(loreId, hintText) {
    const entry = DATA.lore[loreId];
    if (!entry) return;
    selectedLoreKey = loreId;

    loreTag.textContent = entry.tag;
    loreStat.textContent = entry.stat;
    loreTitle.textContent = entry.title;
    loreBody.textContent = entry.body;
    renderLoreArticles(loreArticles, entry.articles);
    if (hintText) {
      loreNavHint.textContent = hintText;
    } else {
      const pos = loreKeys.indexOf(loreId) + 1;
      loreNavHint.textContent = `Note ${pos} of ${loreKeys.length}`;
    }

    document.querySelectorAll(".lore-trigger").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.loreId === loreId);
    });
  }

  function selectLore(loreId, fromUserClick) {
    if (!loreNotesEnabled) return;
    const entry = DATA.lore[loreId];
    if (!entry) return;

    if (fromUserClick) {
      userLockedLore = true;
    }
    renderLoreCard(loreId);

    // On mobile/tablet where sidebar lore card is hidden, open the slide-up drawer
    if (fromUserClick && window.innerWidth <= 980) {
      drawerTag.textContent = entry.tag;
      drawerTitle.textContent = entry.title;
      drawerStat.textContent = entry.stat;
      drawerBody.textContent = entry.body;
      renderLoreArticles(drawerArticles, entry.articles);
      mobileDrawer.hidden = false;
      drawerClose.focus();
    }
  }

  function closeMobileDrawer() {
    mobileDrawer.hidden = true;
  }

  loreCycleBtn.addEventListener("click", () => {
    const currentIdx = selectedLoreKey ? loreKeys.indexOf(selectedLoreKey) : -1;
    const nextKey = loreKeys[(currentIdx + 1) % loreKeys.length];
    userLockedLore = true;
    renderLoreCard(nextKey);
  });

  drawerBackdrop.addEventListener("click", closeMobileDrawer);
  drawerClose.addEventListener("click", closeMobileDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !mobileDrawer.hidden) {
      closeMobileDrawer();
    }
  });

  // Scroll Observer for Stanzas
  function setupScrollTracking() {
    const cards = document.querySelectorAll(".stanza-card");
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the most visible intersecting stanza
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.dataset.stanzaIndex);
          if (!Number.isNaN(idx) && idx !== activeStanzaIdx) {
            userLockedLore = false;
            updateScoreboard(idx);
          }
        }
      },
      {
        rootMargin: "-22% 0px -48% 0px",
        threshold: [0.1, 0.35, 0.6]
      }
    );
    cards.forEach((c) => observer.observe(c));

    // Top reading progress bar
    window.addEventListener(
      "scroll",
      () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        scrollProgressFill.style.width = `${pct}%`;
      },
      { passive: true }
    );
  }

  /* ========================================================================
     3. Story Notes Mode Toggle, Print & Copy Poem
     ======================================================================== */
  toggleLoreBtn.addEventListener("click", () => {
    loreNotesEnabled = !loreNotesEnabled;
    toggleLoreBtn.setAttribute("aria-pressed", String(loreNotesEnabled));
    document.body.classList.toggle("clean-reading-mode", !loreNotesEnabled);
    showToast(loreNotesEnabled ? "Story Notes enabled" : "Clean Poetry Reading Mode");
  });

  function triggerPrint() {
    window.print();
  }
  printBtn.addEventListener("click", triggerPrint);
  printPlateBtn.addEventListener("click", triggerPrint);

  function getPlainTextPoem() {
    const blocks = [DATA.title, ""];
    DATA.stanzas.forEach((stanza) => {
      stanza.lines.forEach((segments) => {
        blocks.push(segments.map((s) => s.text).join(""));
      });
      blocks.push("");
    });
    blocks.push(`-- ${DATA.author}`);
    blocks.push(DATA.date);
    return blocks.join("\n");
  }

  copyPoemBtn.addEventListener("click", async () => {
    const text = getPlainTextPoem();
    try {
      await navigator.clipboard.writeText(text);
      showToast("Full poem copied to clipboard!");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Full poem copied to clipboard!");
    }
  });

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ========================================================================
     4. Broadcast Recitation Mode (Web Speech API)
     ======================================================================== */
  const speechSupported = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

  function stanzaToSpeechText(stanza) {
    return stanza.lines.map((segs) => segs.map((s) => s.text).join("")).join(" ");
  }

  function setSpeakingUI(active, stanzaIdx) {
    isSpeaking = active;
    bcState.textContent = active ? `ON AIR • STANZA ${DATA.stanzas[stanzaIdx].numeral}` : "READY";
    bcPlayIcon.textContent = active ? "⏸" : "▶";
    bcPlayText.textContent = active ? "Stop Broadcast" : "Recite Poem";
    navListenLabel.textContent = active ? "Stop" : "Broadcast";

    document.querySelectorAll(".stanza-card").forEach((el, i) => {
      el.classList.toggle("is-speaking", active && i === stanzaIdx);
    });
  }

  function stopBroadcast() {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingUI(false, speakingStanzaIdx);
    bcCaption.textContent = "Reads Robin Hook’s verses stanza by stanza with synchronized scrolling and highlight.";
  }

  function speakStanza(idx) {
    if (!speechSupported) {
      showToast("Speech recitation is not supported in this browser.");
      return;
    }
    if (idx < 0 || idx >= DATA.stanzas.length) {
      stopBroadcast();
      showToast("“It’s a great night to be a Bronco!” — End of broadcast.");
      return;
    }

    window.speechSynthesis.cancel();
    speakingStanzaIdx = idx;
    const stanza = DATA.stanzas[idx];
    setSpeakingUI(true, idx);
    userLockedLore = false;
    updateScoreboard(idx);

    const card = document.getElementById(stanza.id);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    bcCaption.textContent = `Now reciting Stanza ${stanza.numeral}: ${stanza.chapter}`;

    const text =
      idx === 0
        ? `${DATA.title}. ${stanzaToSpeechText(stanza)}`
        : idx === DATA.stanzas.length - 1
          ? `${stanzaToSpeechText(stanza)} By ${DATA.author}, ${DATA.date}.`
          : stanzaToSpeechText(stanza);

    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = speeds[speedIdx];
    utter.pitch = 0.96;

    // Prefer a rich English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en-US/i.test(v.lang) && /Natural|Google|David|Guy|Aria/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang));
    if (preferred) utter.voice = preferred;

    utter.onend = () => {
      if (isSpeaking && speakingStanzaIdx === idx) {
        if (idx + 1 < DATA.stanzas.length) {
          speakStanza(idx + 1);
        } else {
          stopBroadcast();
          fireConfetti(70);
          showToast("“It’s a great night to be a Bronco!”");
        }
      }
    };

    utter.onerror = () => {
      if (isSpeaking) stopBroadcast();
    };

    window.speechSynthesis.speak(utter);
  }

  function toggleBroadcast(startFromTop = false) {
    if (isSpeaking) {
      stopBroadcast();
    } else {
      speakStanza(startFromTop ? 0 : activeStanzaIdx);
    }
  }

  bcPlayPause.addEventListener("click", () => toggleBroadcast(false));
  navListenBtn.addEventListener("click", () => toggleBroadcast(false));
  heroListenBtn.addEventListener("click", () => toggleBroadcast(true));

  bcPrev.addEventListener("click", () => {
    const target = Math.max(0, (isSpeaking ? speakingStanzaIdx : activeStanzaIdx) - 1);
    speakStanza(target);
  });

  bcNext.addEventListener("click", () => {
    const target = Math.min(DATA.stanzas.length - 1, (isSpeaking ? speakingStanzaIdx : activeStanzaIdx) + 1);
    speakStanza(target);
  });

  bcSpeed.addEventListener("click", () => {
    speedIdx = (speedIdx + 1) % speeds.length;
    bcSpeed.textContent = `${speeds[speedIdx].toFixed(2).replace(/0$/, "")}×`;
    if (isSpeaking) {
      speakStanza(speakingStanzaIdx);
    }
  });

  window.addEventListener("beforeunload", () => {
    if (speechSupported) window.speechSynthesis.cancel();
  });

  /* ========================================================================
     5. United Center Interactive Shot Chart ("Eight Times Three")
     ======================================================================== */
  function renderShotChart() {
    shotMarkersLayer.innerHTML = "";
    DATA.rashodThrees.forEach((shot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shot-marker";
      btn.style.left = `${shot.x}%`;
      btn.style.top = `${shot.y}%`;
      btn.textContent = String(shot.num);
      btn.dataset.shotNum = String(shot.num);
      btn.setAttribute("aria-label", `Three-pointer #${shot.num}: ${shot.label}`);
      btn.addEventListener("click", () => activateShot(shot, true));
      shotMarkersLayer.appendChild(btn);
    });
  }

  function activateShot(shot, celebrateEighth) {
    madeShots.add(shot.num);

    document.querySelectorAll(".shot-marker").forEach((el) => {
      const num = Number(el.dataset.shotNum);
      el.classList.toggle("made", madeShots.has(num));
      el.classList.toggle("current", num === shot.num);
    });

    // Draw trajectory arc from shot marker (in 400x280 SVG coords) to rim (200, 40)
    const sx = (shot.x / 100) * 400;
    const sy = (shot.y / 100) * 280;
    const cx = (sx + 200) / 2;
    const cy = Math.min(sy, 40) - 48;
    shotArcPath.setAttribute("d", `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} 200 40`);
    shotArcPath.setAttribute("opacity", "0.95");

    threeCounter.textContent = `${madeShots.size} / 8 THREES`;
    shotCallKicker.textContent = `THREE-POINTER #${shot.num} OF 8 • RASHOD JOHNSON`;
    shotCallTitle.textContent = shot.label;
    shotCallDesc.textContent = shot.desc;

    if (shotTimePill) {
      shotTimePill.textContent = `⏱ ${shot.time}`;
      shotTimePill.classList.toggle("is-exact", Boolean(shot.exact));
    }
    if (shotScorePill) {
      shotScorePill.textContent = shot.scoreAfter;
      shotScorePill.classList.toggle("is-exact", Boolean(shot.exact));
    }
    if (ucWmuPts && shot.wmuPts) ucWmuPts.textContent = shot.wmuPts;
    if (ucClemPts && shot.clemPts) ucClemPts.textContent = shot.clemPts;
    if (ucClockLabel && shot.bugStatus) ucClockLabel.textContent = shot.bugStatus;

    if (shot.num === 8 && celebrateEighth) {
      setTimeout(triggerBuzzerCelebration, 1100);
    }
  }

  function replayAllThrees() {
    clearTimeout(replayTimer);
    madeShots.clear();
    threeCounter.textContent = "0 / 8 THREES";
    document.querySelectorAll(".shot-marker").forEach((el) => {
      el.classList.remove("made", "current");
    });

    let i = 0;
    function step() {
      if (i >= DATA.rashodThrees.length) return;
      const shot = DATA.rashodThrees[i];
      activateShot(shot, i === DATA.rashodThrees.length - 1);
      i += 1;
      if (i < DATA.rashodThrees.length) {
        replayTimer = setTimeout(step, 1250);
      }
    }
    step();
  }

  function playVintageHorn() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Dual-oscillator arena horn sound (warm sawtooth + square)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(112, now);
      osc2.frequency.setValueAtTime(148, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      gain.gain.setValueAtTime(0.11, now + 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.1);
      osc2.stop(now + 1.1);
    } catch {
      // Audio playback blocked or unavailable; visual celebration still runs
    }
  }

  function triggerBuzzerCelebration() {
    playVintageHorn();
    ucFinalBug.classList.add("buzzer-flash");
    if (ucWmuPts) ucWmuPts.textContent = "75";
    if (ucClemPts) ucClemPts.textContent = "72";
    ucClockLabel.textContent = "0:00 FINAL HORN • WMU 75, CLEMSON 72!";
    fireConfetti(110);
    setTimeout(() => {
      ucFinalBug.classList.remove("buzzer-flash");
      ucClockLabel.textContent = "FINAL • NCAA FIRST ROUND • MIDWEST REGION";
    }, 2800);
  }

  replayThreesBtn.addEventListener("click", replayAllThrees);
  soundHornBtn.addEventListener("click", () => {
    activateShot(DATA.rashodThrees[7], true);
  });

  /* ========================================================================
     6. Lightweight Brown & Gold Confetti Burst (Canvas)
     ======================================================================== */
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let confettiAnim = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function fireConfetti(count = 90) {
    const colors = ["#F1C44F", "#D4A024", "#F9DC84", "#492C1D", "#FAF6EE"];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 120,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.5 + Math.random() * 5.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1
      });
    }
    if (!confettiAnim) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vrot;
      if (p.y > canvas.height * 0.8) {
        p.alpha -= 0.025;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 40);
    if (particles.length > 0) {
      confettiAnim = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnim = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ========================================================================
     Initialize Everything
     ======================================================================== */
  renderPoem();
  renderRoster();
  renderWhereAreTheyNow();
  renderShotChart();
  setupScrollTracking();
  updateScoreboard(0);
})();
