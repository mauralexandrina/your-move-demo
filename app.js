// Your Move demo: a single-page, dependency-free prototype.
(() => {
  // ?view=meta hides the course-question tags for readers outside the class and opens on the deck.
  const META_VIEW = new URLSearchParams(location.search).get("view") === "meta";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const state = {
    i: 0,
    route: "dinner",
    notifs: {},            // id -> "approved" | "skipped"
    deckOrder: DECK.map((c) => c.id),   // cards still waiting, top first
    choices: {},           // card id -> option id
    log: [
      { id: "seed1", tier: "low", icon: "↻", text: "Reordered dish soap, $9", why: "Sent as a notification. Went ahead at 6 PM.", time: "Mon 6:00 PM", undoable: false },
      { id: "seed2", tier: "med", icon: "✓", text: "Booked Christmas dinner for 4, Dec 25 7 PM", why: "Approved in Your Move. You picked the suggested option.", time: "Sun 9:12 PM", undoable: true },
      { id: "seed3", tier: "low", icon: "?", text: "Spot-check: reorder of trash bags, $14, sent to you for review", why: "Autopilot spot-check (1 in 10).", time: "Sat 10:02 AM", undoable: false }
    ],
    autopilot: false,
    batchOpen: false,      // lock screen: daily batch group expanded
    batchTime: "18:00",    // set in Controls
    critical: true,        // send time-critical items right away
    floorNote: null,       // category id whose irreversible floor was hit
    flight: "idle",       // idle | scan | ok
    askedQ: false,
    trap: null,            // null | "missed" | "caught"
    tiers: Object.fromEntries(SETTINGS.map((s) => [s.id, s.tier])),
    never: Object.fromEntries(NEVER.map((n) => [n, true])),
    toast: null
  };

  const screenEl = $("#screen");
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const notesEl = $("#notes");

  const addLog = (entry) => {
    const id = "l" + Date.now() + Math.random().toString(16).slice(2, 6);
    state.log.unshift({ id, time: "Just now", undoable: true, ...entry });
    return id;
  };
  // Undo a log entry and reverse whatever it did elsewhere in the demo.
  const undoLog = (id) => {
    const e = state.log.find((x) => x.id === id);
    if (!e || e.undone) return;
    e.undone = true;
    const r = e.ref || {};
    if (r.kind === "notif") delete state.notifs[r.id];
    if (r.kind === "autopilot") state.autopilot = false;
    if (r.kind === "deck" && !state.deckOrder.includes(r.id)) state.deckOrder.unshift(r.id);  // card comes back on top
  };
  const deckTop = () => DECK.find((c) => c.id === state.deckOrder[0]);
  const fmtTime = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  const shortTime = (hhmm) => fmtTime(hhmm).replace(":00", "");

  function showToast(msg, logId, ms = 5000) {
    state.toast = { msg, logId };
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => { state.toast = null; render(); }, ms);
  }
  // Sends and cancellations can't be reversed once done, so Muse holds them
  // for a short window (like undo send). After it, the log entry loses Undo.
  const UNDO_WINDOW_MS = 10000;
  function holdFinal(logId, c) {
    setTimeout(() => {
      const e = state.log.find((x) => x.id === logId);
      if (!e || e.undone) return;
      e.undoable = false;
      e.why = `Approved in Your Move · ${c.space}. ${c.final.done}`;
      if (state.toast && state.toast.logId === logId) showToast(c.final.done, null, 3000);
      render();
    }, UNDO_WINDOW_MS);
  }

  // Routing rule (a hypothesis): irreversible always goes to thread review.
  const total = (sc) => Object.values(sc).reduce((a, b) => a + b, 0);
  function routeTier(sc) {
    const t = total(sc);
    if (sc.Reversibility === 3 || t >= 11 || (sc.Money === 3 && sc.Frequency === 3)) return "high";
    if (sc.Reversibility === 2 || t >= 8) return "med";
    return "low";
  }

  // ---------- Muse-style chrome (generic avatar, no logo) ----------
  const svg = (d, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    chat: svg('<path d="M12 4c4.7 0 8 3 8 7s-3.3 7-8 7c-1 0-2-.1-2.9-.4L5 19l1-3.3C4.7 14.4 4 12.8 4 11c0-4 3.3-7 8-7z"/>'),
    feed: svg('<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 12.5h6M9 16h3"/>'),
    ideas: svg('<path d="M9 17h6M10 20h4M12 4a5.5 5.5 0 0 0-3.3 9.9c.5.4.8 1 .8 1.6V16h5v-.5c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 4z"/>'),
    goals: svg('<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>'),
    yourmove: svg('<rect x="6" y="3.5" width="12" height="15" rx="2.5"/><path d="M4 7v11a3 3 0 0 0 3 3h9"/><path d="M9.5 10.5l1.8 1.8 3.4-3.6"/>'),
    library: svg('<circle cx="7.5" cy="7.5" r="3"/><path d="M16.5 4.2l3.2 5.3h-6.4z"/><circle cx="7.5" cy="16.5" r="3"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.5"/>'),
    menu: svg('<path d="M6 9h12M6 15h12"/>'),
    more: svg('<circle cx="6.5" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="17.5" cy="12" r=".6" fill="currentColor"/>'),
    close: svg('<path d="M7 7l10 10M17 7L7 17"/>'),
    plus: svg('<path d="M12 6v12M6 12h12"/>', 22),
    mic: svg('<rect x="9.5" y="4" width="5" height="10" rx="2.5"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3"/>', 22),
    chev: svg('<path d="M10 7l5 5-5 5"/>', 18),
    sliders: svg('<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>', 22),
    info: svg('<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>', 18),
    heart: svg('<path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.5C19 14.6 12 19 12 19z"/>', 20),
    spark: svg('<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z"/><path d="M18.5 15.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>', 20)
  };
  const statusBar = (dark) => `<div class="status ${dark ? "onphoto" : ""}"><span>9:41</span><span class="island" aria-hidden="true"></span><span class="sicons" aria-hidden="true"><svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg viewBox="0 0 26 12" width="25" height="12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor"/><rect x="23.5" y="4" width="1.8" height="4" rx=".9" fill="currentColor" opacity=".45"/></svg></span></div>`;
  // Header: round glass buttons and a centered assistant avatar with its name pill.
  const museHead = (right, to, label) => `<div class="mhead">
      <span class="rbtn" aria-hidden="true">${ICON.menu}</span>
      <div class="avatar" aria-hidden="true"><span class="orb"></span><span class="aname">Muse</span></div>
      ${right && to ? `<button class="rbtn" data-go="${to}" aria-label="${label}">${ICON[right]}</button>`
        : right ? `<span class="rbtn" aria-hidden="true">${ICON[right]}</span>` : `<span class="rbtn blank"></span>`}
    </div>`;
  const appbar = (h, p) => `<div class="appbar"><h1>${h}</h1>${p ? `<p>${p}</p>` : ""}</div>`;
  // Floating tab bar. Your Move is the proposed new tab; only demo screens are tappable.
  const TABS = [["chat", "Main chat", "thread"], ["feed", "Feed"], ["ideas", "Ideas"], ["goals", "Goals"], ["yourmove", "Your Move", "deck"], ["library", "Library", "spaces"]];
  const tabbar = (active) => `<nav class="tabbar" aria-label="App tabs">${TABS.map(([k, label, to]) => {
      const badge = k === "yourmove" && state.deckOrder.length ? `<span class="badge">${state.deckOrder.length}</span>` : "";
      return to
        ? `<button class="tab ${active === k ? "on" : ""}" data-go="${to}" aria-label="${label}"${active === k ? ' aria-current="page"' : ""}>${ICON[k]}${badge}</button>`
        : `<span class="tab" aria-hidden="true">${ICON[k]}</span>`;
    }).join("")}</nav>`;
  const sheetHead = (title, sub, back = "deck") => `<div class="shead"><span class="grab" aria-hidden="true"></span>
      <div class="shrow"><span class="rbtn blank"></span><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div><button class="rbtn" data-go="${back}" aria-label="Close">${ICON.close}</button></div></div>`;
  const pill = (tier) => `<span class="pill ${tier}">${TIERS[tier].name}</span>`;
  const facts = (list) => `<dl class="facts">${list.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;

  // ---------- screens ----------
  const views = {
    problem() {
      const chips = ["Goals", "Ideas", "Side chat", "Activity log"];
      return `${statusBar()}${museHead()}<div class="body cover">
        <span class="kicker">Concept</span>
        <h1 class="grad">Your Move</h1>
        <p class="muted" style="margin:0">Muse already does the legwork. What it can't do is decide for you, and today those decisions are scattered.</p>
        <div class="card widget t-blue">
          <div class="small muted">Where one task was waiting, in a real account</div>
          <div class="collapse" aria-hidden="true">
            <div class="chips scatter">${chips.map((c, k) => `<span class="chip" style="--k:${k}">${c}</span>`).join("")}</div>
            <span class="chip one">↓ Your Move</span>
          </div>
          <p class="sr">Goals, Ideas, Side chat, Activity log</p>
          <p class="small" style="margin:10px 0 0">A clothing return showed up in four places, each asking for something different. The activity log said it had already failed.</p>
        </div>
        <h3 class="sect">From interviews with 3 Muse users</h3>
        <div class="qlist">${QUOTES.map((q, k) => `<div class="feat"><span class="emo" aria-hidden="true">${["💬", "🧵", "🔔"][k] || "💬"}</span><p class="quote">"${esc(q)}"</p></div>`).join("")}</div>
        <div class="feat pitch"><span class="emo" aria-hidden="true">✨</span><p><b>Your Move:</b> <span class="muted">one place for everything waiting on you, with each task sent to the lightest surface that is safe for its stakes.</span></p></div>
        <button class="btn go wide" data-go="routing">See how it works</button>
      </div>`;
    },

    routing() {
      const t = ROUTE_TASKS.find((x) => x.id === state.route);
      const tier = routeTier(t.s);
      return `${statusBar()}${appbar("How Muse routes", "Score each task, then pick the surface")}
      <div class="body route">
        <div class="chips">${ROUTE_TASKS.map((x) => `<button class="chip ${x.id === t.id ? "on" : ""}" data-route="${x.id}" aria-pressed="${x.id === t.id}">${esc(x.label)}</button>`).join("")}</div>
        <div class="score group">
          <div class="spread"><b>${esc(t.label)}</b><span class="total">Score ${total(t.s)} of 15</span></div>
          <div class="bars">${Object.entries(t.s).map(([k, v]) => `<span>${k}</span><span class="bar" role="img" aria-label="${k} ${v} of 3"><i style="width:${(v / 3) * 100}%"></i></span><span class="v">${v}</span>`).join("")}</div>
          <p class="small muted" style="margin:10px 0 0">Each part is scored 1 to 3. Others: 1 is only me, 2 is one person I know, 3 is a group or someone new. Frequency: 1 is routine, 3 is first time.</p>
        </div>
        <h3 class="sect">Sent to</h3>
        <div class="tiers group">${["low", "med", "high"].map((k) => `<div class="tier ${k} ${tier === k ? "hit" : ""}"><span class="tdot" aria-hidden="true"></span><span class="tt"><b>${TIERS[k].name}</b><span>${TIERS[k].desc}</span></span>${tier === k ? `<span class="tick" aria-hidden="true">✓</span><span class="sr">Selected tier</span>` : ""}</div>`).join("")}</div>
        ${t.s.Reversibility === 3 ? `<p class="override">Can't be undone, so it always goes to a full review.</p>` : ""}
        <p class="roundup">If Muse isn't sure about a score, it rounds up to the safer surface.</p>
        <p class="small muted footnote">Cut-offs are a hypothesis we would test, not a rule.</p>
      </div>`;
    },

    lock() {
      const bt = shortTime(state.batchTime);
      const appIcon = `<span class="appicon" aria-hidden="true">✦</span>`;
      const items = LOCK_NOTIFS.map((x) => {
        const st = state.notifs[x.id];
        return `<div class="bitem">
          <b>${esc(x.title)}</b>
          <div class="small">${esc(x.body.replace("{batch}", bt))}</div>
          ${st ? `<div class="small result">${st === "approved" ? "✓ Done. Undo in the activity log." : "Skipped. Nothing will happen."}</div>`
               : `<div class="acts"><button data-notif="${x.id}" data-act="skip">${x.stop}</button><button class="go" data-notif="${x.id}" data-act="go">${x.go}</button></div>`}
        </div>`;
      }).join("");
      const urgentBody = `<div class="sentnow">${esc(LOCK_URGENT.why)}</div>
          <b>${esc(LOCK_URGENT.title)}</b>
          <div class="small">${esc(LOCK_URGENT.body)}</div>
          <div class="acts"><button class="go" data-go="deck">Open</button></div>`;
      const urgent = `<div class="notif urgent">
          <div class="nhead">${appIcon}<span class="app">Muse</span><span class="when">now</span></div>
          ${urgentBody}
        </div>`;
      const held = state.critical ? "" : `<div class="bitem"><div class="small muted">Held for the batch. Time-critical alerts are off in Controls.</div>${urgentBody}</div>`;
      const count = LOCK_NOTIFS.length + (state.critical ? 0 : 1);
      const group = `<div class="notif group ${state.batchOpen ? "open" : ""}">
          <button class="grouphead" data-batch aria-expanded="${state.batchOpen}">
            ${appIcon}<span class="app">Your Move · Daily batch, ${fmtTime(state.batchTime)}</span>
            <span class="when">${state.batchOpen ? "Show less" : `${count} decisions`}</span>
          </button>
          ${state.batchOpen
            ? held + items + `<button class="more" data-go="deck">+ 4 decisions in Your Move</button>`
            : `<div class="small gsum">${LOCK_NOTIFS.map((x) => esc(x.title)).join(" · ")}</div><div class="small gsum muted">Tap to open</div>`}
        </div>`;
      return `<div class="lock"><svg class="wall" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6f86"/><stop offset="1" stop-color="#2b3443"/></linearGradient>
          <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4558"/><stop offset="1" stop-color="#161b24"/></linearGradient>
          <radialGradient id="sun" cx=".7" cy=".42" r=".5"><stop offset="0" stop-color="#ffd2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffd2a8" stop-opacity="0"/></radialGradient></defs>
          <rect width="390" height="844" fill="url(#sun)"/>
          <path d="M0 560 L70 500 L120 530 L190 440 L250 500 L300 470 L390 530 V844 H0Z" fill="url(#m1)" opacity=".85"/>
          <path d="M0 640 L60 600 L130 630 L210 560 L280 620 L340 590 L390 615 V844 H0Z" fill="url(#m2)"/></svg>${statusBar(true)}
        <div class="clock"><div class="d">Tuesday, December 8</div><div class="t">9:41</div></div>
        <div class="notifs">${state.critical ? urgent : ""}${group}</div>
        <div class="lockfoot" aria-hidden="true"></div></div>`;
    },

    deck() {
      const left = state.deckOrder.length;
      if (left <= 0) {
        return `${statusBar()}${museHead()}${appbar("Your Move", "All caught up")}
          <div class="body"><div class="done"><div class="big" aria-hidden="true">✓</div><h3>Nothing is waiting on you</h3>
          <p class="muted">Your choices are in the activity log, where you can undo them.</p>
          <button class="btn" data-reset-deck>Replay the deck</button></div></div>${tabbar("yourmove")}`;
      }
      const resolved = DECK.length - left;
      const dots = DECK.map((_, k) => `<i class="${k < resolved ? "past" : k === resolved ? "on" : ""}"></i>`).join("");
      const cards = state.deckOrder.slice(0, 2).map((id, k) => deckCard(DECK.find((c) => c.id === id), k === 1)).reverse().join("");
      return `${statusBar()}${museHead("sliders", "controls", "Controls")}${appbar("Your Move", `${left} waiting on you`)}
        <div class="body deckbody"><div class="dots" role="img" aria-label="${resolved} of ${DECK.length} done">${dots}</div><div class="deckwrap" id="deckwrap">${cards}</div></div>${tabbar("yourmove")}`;
    },

    detail() {
      const c = DECK.find((x) => x.id === "dinner");
      const sel = state.choices[c.id] || "a";
      return `${statusBar()}<div class="sheetview">${sheetHead("Card detail", "Saturday dinner for 6")}
        <div class="body">
            <div class="row" style="flex-wrap:wrap"><span class="pill med">${esc(c.due)}</span><span class="pill neutral">${esc(c.space)}</span></div>
            <h4>${esc(c.title)}</h4>
            <div class="group optgroup">${c.options.map((o) => optRow(o, sel === o.id, `data-detail-opt="${o.id}"`)).join("")}</div>
            <div class="why"><b>Why this pick.</b> ${esc(c.why)}</div>
            <p class="small"><span class="pill paid">Paid placement</span> Harbor Table paid to be shown. It is never the suggested option.</p>
            <div class="group">${facts([["Approval covers", "6 people, Sat 7:30 PM, up to $50 a person"], ["If any of that changes", "Approval is void and the card returns"], ...c.facts])}</div>
            <details class="rank">
              <summary>How Muse ranked these</summary>
              <div class="bars rankbars">${RANKING.map(([k, v]) => `<span>${esc(k)}</span><span class="bar" role="img" aria-label="${v}%"><i style="width:${v}%"></i></span><span class="v">${v}%</span>`).join("")}</div>
              <p class="small" style="margin:8px 0 0;font-weight:600">Paid placement never changes the ranking.</p>
            </details>
        </div></div>`;
    },

    thread() {
      const f = ROUTE_TASKS.find((x) => x.id === "flight").s;
      const breakdown = `Money ${f.Money} · Reversibility ${f.Reversibility} · Others ${f.Others} · Time ${f["Time pressure"]} · Frequency ${f.Frequency} = ${total(f)}`;
      return `${statusBar()}${museHead("more")}
        <div class="body chat">
          <div class="stamp">9:41 AM</div>
          <div class="bubble muse"><p>This one needs a full look before I book it, because it can't be refunded.</p></div>
          <div class="card review widget t-red">
            <span class="pill high">${TIERS.high.app}: can't be refunded</span>
            <h4>Boston to Lisbon, round trip</h4>
            <div class="hero">${route({ from: "BOS", fromName: "Boston", to: "LIS", toName: "Lisbon", when: "Mar 14 to Mar 22 · Round trip" })}</div>
            <div class="kv"><span class="muted">Travelers</span><b>Dana, Sam</b></div>
            <div class="kv"><span class="muted">Fare</span><b>$912 total</b></div>
            <div class="kv"><span class="muted">Refunds</span><b class="risk">None. Changes cost $200</b></div>
            <div class="kv"><span class="muted">Card</span><b>Visa ending 4021</b></div>
            <div class="kv"><span class="muted">If you do nothing</span><b>Not booked</b></div>
            <div class="whyfull"><div class="whyhead"><b class="small">Why this needs full review</b>
              <button class="btn link small" data-route-go="flight">How routing works</button></div>
              <div class="small">${breakdown}</div></div>
            ${state.flight === "ok"
              ? `<div style="text-align:center"><div class="faceid ok" aria-hidden="true">✓</div><b>Booked.</b><p class="small muted">Confirmation sent. This one is in the log, without undo.</p></div>`
              : state.flight === "scan"
              ? `<div style="text-align:center" role="status"><div class="faceid scan" aria-hidden="true">☺</div><p class="small muted">Checking Face ID</p></div>`
              : `<div class="btns"><button class="btn" data-ask ${state.askedQ ? "disabled" : ""}>Ask a question</button><button class="btn go" data-faceid>Confirm with Face ID</button></div>`}
          </div>
          ${state.askedQ ? `<div class="bubble me"><p>Is the change fee per person?</p></div>
          <div class="bubble muse"><p>The $200 change fee applies per traveler. Want me to look for a refundable fare? It's $1,040.</p></div>` : ""}
        </div>
        <div class="composer" aria-hidden="true">${ICON.plus}<span>Message</span>${ICON.mic}</div>`;
    },

    autopilot() {
      const a = AUTOPILOT;
      return `${statusBar()}${museHead()}${appbar("Your Move", "Suggested for you")}
        <div class="body">
          <div class="card widget t-green">
            <span class="pill low">Offer</span>
            <h4>${esc(a.title)}</h4>
            <p class="muted" style="margin:0">${esc(a.lead)}</p>
            <div class="track" role="img" aria-label="${a.track} of ${a.track} approved as is">${"<i>✓</i>".repeat(a.track)}<span class="small">${a.track} of ${a.track} approved as is</span></div>
            <h3 class="sect">The rules Muse would follow</h3>
            <ul class="rules">${a.conditions.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
            ${state.autopilot
              ? `<div class="why okbox"><b>Autopilot is on for household reorders.</b> Every order appears in the activity log. Turn it off any time in Controls.</div><div class="btns"><button class="btn" data-autopilot="off">Turn off</button></div>`
              : `<div class="btns"><button class="btn" data-autopilot="later">Not now</button><button class="btn go" data-autopilot="on">Turn on</button></div>`}
          </div>
          <p class="small muted" style="padding:0 4px">Purchases in general, travel and anything on your never-list are not offered for autopilot.</p>
        </div>${tabbar("yourmove")}`;
    },

    log() {
      return `${statusBar()}${museHead()}${appbar("Activity", "Everything Muse did, and why")}
        <div class="body">${state.log.map((e) => `
          <div class="logitem ${e.undone ? "undone" : ""}">
            <div class="ic ${e.tier}" aria-hidden="true">${e.icon}</div>
            <div style="flex:1;min-width:0"><b>${esc(e.text)}</b><div class="small muted">${esc(e.why)}</div><div class="small muted">${esc(e.time)}</div></div>
            ${e.undoable && !e.undone ? `<button class="btn link" data-undo="${e.id}">Undo</button>` : e.undone ? `<span class="small muted">Undone</span>` : ""}
          </div>`).join("")}</div>${tabbar("yourmove")}`;
    },

    controls() {
      return `${statusBar()}<div class="sheetview">${sheetHead("Controls", "You decide how much each kind of task needs you")}
        <div class="body">
          <h3 class="sect">Task categories</h3>
          <div class="group">
          ${SETTINGS.map((s) => `<div class="setrow"><div class="spread" style="margin-bottom:8px"><b>${esc(s.name)}</b>${s.id === "reorders" && state.autopilot ? `<span class="pill low">Autopilot</span>` : ""}</div>
            <div class="seg" role="group" aria-label="${esc(s.name)}">${["low", "med", "high"].map((k) => `<button class="${state.tiers[s.id] === k ? "on" : ""}" aria-pressed="${state.tiers[s.id] === k}" data-tier="${s.id}:${k}">${TIERS[k].app}</button>`).join("")}</div>
            ${state.floorNote === s.id ? `<p class="floornote" role="status">${esc(s.floorNote)}</p>` : ""}</div>`).join("")}
          </div>
          <h3 class="sect">Delivery</h3>
          <div class="group">
            <div class="setrow spread"><label for="batchtime"><b>Daily batch time</b></label><input type="time" id="batchtime" value="${state.batchTime}"></div>
            <div class="setrow spread"><b id="critlabel">Send time-critical items right away</b><button class="toggle ${state.critical ? "on" : ""}" role="switch" aria-checked="${state.critical}" aria-labelledby="critlabel" data-critical></button></div>
          </div>
          <h3 class="sect">Never-list</h3>
          <p class="small muted" style="margin:0 0 8px">No approval or autopilot can unlock these.</p>
          <div class="group">${NEVER.map((n) => `<div class="never"><span>${esc(n)}</span><span class="nv">Never</span></div>`).join("")}</div>
        </div></div>`;
    },

    spaces() {
      const waiting = SPACE.items.filter((x) => x[2]).length;
      const emoji = ["✈️", "🚗", "🏨", "🍽️", "🅿️", "🏨"];
      return `${statusBar()}${museHead("more")}<div class="cover-art" aria-hidden="true"><span>✈️</span></div>${appbar(SPACE.name, `Jan 9 to Jan 14 · ${SPACE.items.length} items`)}
        <div class="body">
          <button class="banner widget t-amber" data-go="deck"><span class="emo" aria-hidden="true">🗂️</span><span style="flex:1"><b>${waiting} decisions waiting on you</b><br><span class="small blue">Open them in Your Move</span></span><span class="chev" aria-hidden="true">${ICON.chev}</span></button>
          <div class="space">${SPACE.items.map(([n, s, w], k) => `<div class="item ${w ? "wait" : ""}"><span class="emo" aria-hidden="true">${emoji[k]}</span><span class="it"><b>${esc(n)}</b><span class="st">${esc(s)}</span></span></div>`).join("")}</div>
        </div>${tabbar("library")}`;
    },

    test() {
      const T = TEST_PLAN;
      const mini = (col, row) => {
        const approve = row === 0;
        const body = approve
          ? `<i class="ln w8"></i><i class="ln w5"></i><span class="mb"><i></i><i class="dk"></i></span>`
          : `<span class="mo"></span><span class="mo"></span><span class="mo"></span>`;
        return col === 0
          ? `<div class="mini stack"><div class="mc back"></div><div class="mc">${body}</div></div>`
          : `<div class="mini list">${[0, 1, 2].map((k) => `<div class="mr">${k === 0 ? body : `<i class="ln w8"></i>`}</div>`).join("")}</div>`;
      };
      const trap = T.trap;
      return `${statusBar()}${appbar("Test plan", "Planned, not yet run")}
        <div class="body">
          <div class="grid2" role="table" aria-label="2 by 2 test design">
            <span></span>${T.cols.map((c) => `<b class="gh" role="columnheader">${c}</b>`).join("")}
            ${T.rows.map((r, ri) => `<b class="gr" role="rowheader">${r}</b>${T.cols.map((_, ci) => `<div class="cell" role="cell">${mini(ci, ri)}</div>`).join("")}`).join("")}
          </div>
          <ul class="plan">${T.metrics.map(([k, v]) => `<li><b>${k}:</b> ${esc(v)}</li>`).join("")}</ul>
          <div class="card trap">
            <div class="spread"><b>Try the trap</b><span class="pill neutral">Demo</span></div>
            <p class="small muted" style="margin:6px 0">${esc(trap.note)}</p>
            <div class="trapcard"><span class="pill med">Your Move card</span><h4>${esc(trap.title)}</h4>
            ${state.trap
              ? `<p class="trapres ${state.trap}" role="status">${state.trap === "missed" ? "Missed it. This is what we would measure." : "Caught it."}</p><button class="btn link small" data-trap="reset">Try again</button>`
              : `<div class="btns"><button class="btn" data-trap="caught">Skip</button><button class="btn" data-trap="caught">Change</button><button class="btn go" data-trap="missed">Approve</button></div>`}
            </div>
          </div>
        </div>`;
    }
  };

  // Card hero visuals, drawn only from facts already on the card.
  const route = (h) => `<div class="hroute">
      <div class="hend"><b>${esc(h.from)}</b><span>${esc(h.fromName)}</span></div>
      <div class="hpath" aria-hidden="true"><i></i><span>✈</span><i></i></div>
      <div class="hend r"><b>${esc(h.to)}</b><span>${esc(h.toName)}</span></div></div>
      <div class="hmeta"><span class="muted small">${esc(h.when)}</span>${h.price ? `<span class="hprice"><b>${esc(h.price)}</b>${h.was ? `<s>${esc(h.was)}</s>` : ""}</span>` : ""}</div>`;
  function hero(h) {
    if (!h) return "";
    if (h.kind === "route") return `<div class="hero">${route(h)}</div>`;
    if (h.kind === "match") return `<div class="hero hmatch"><span class="ring" style="--p:${(h.n / h.of) * 100}" role="img" aria-label="${h.n} of ${h.of} ${esc(h.label)}"><b>${h.n}</b><span>of ${h.of}</span></span>
        <div><b>${esc(h.label[0].toUpperCase() + h.label.slice(1))}</b><div class="hchips">${h.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div></div></div>`;
    if (h.kind === "pair") return `<div class="hero"><div class="muted small" style="margin-bottom:8px">${esc(h.when)}</div>${h.rows.map(([a, b, act]) => `<div class="hpair ${act === "Keep" ? "keep" : "drop"}"><span class="hcar" aria-hidden="true">🚗</span><span class="it"><b>${esc(a)}</b><span class="st">${esc(b)}</span></span><span class="hact">${esc(act)}</span></div>`).join("")}</div>`;
    return "";
  }
  const thumb = (o) => o.swatch ? `<span class="thumb sw" style="--sw:${o.swatch}" aria-hidden="true"></span>` : o.thumb ? `<span class="thumb t-${o.tone || "blue"}" aria-hidden="true">${o.thumb}</span>` : "";
  const optLabels = (o) => `${o.suggested ? `<span class="pill sug">Suggested</span>` : ""}${o.paid ? `<span class="pill paid">Paid placement</span>` : ""}`;
  const optRow = (o, sel, attr) => `<button class="opt ${sel ? "sel" : ""}" ${attr} aria-pressed="${sel}">${thumb(o)}<span class="ot"><b>${esc(o.name)}</b><span class="${o.over ? "over" : ""}">${esc(o.sub)}</span>${o.suggested || o.paid ? `<span class="olabels">${optLabels(o)}</span>` : ""}</span><span class="radio"></span></button>`;

  function deckCard(c, behind) {
    let inner;
    if (c.type === "approve") {
      inner = `${facts(c.facts)}
        <div class="btns"><button class="btn" data-deck="skip">Skip</button><button class="btn go" data-deck="go">${ICON.spark}<span>${esc(c.go)}</span></button></div>`;
    } else {
      const sel = state.choices[c.id];
      inner = c.options.map((o) => optRow(o, sel === o.id, `data-opt="${c.id}:${o.id}"`)).join("")
        + (c.share ? `<button class="btn link small share" data-share>Share with the group</button>` : "")
        + facts(c.facts)
        + `<div class="btns"><button class="btn" data-deck="skip">Skip for now</button><button class="btn go" data-deck="go" ${sel ? "" : "disabled"}>${ICON.spark}<span>Confirm</span></button></div>`;
    }
    return `<div class="deckcard ${behind ? "behind" : ""}" ${behind ? 'aria-hidden="true"' : 'id="topcard"'}>
      <div class="card dcard" style="height:100%;overflow-y:auto;margin:0">
        <div class="ptop"><span class="pemo" aria-hidden="true">${c.emo || "✨"}</span><div class="ptext">
          <div class="kline"><span class="pill ${c.tier}">${esc(c.due || TIERS[c.tier].app)}</span><span class="sep" aria-hidden="true">·</span><button class="from" data-go="spaces">${esc(c.space)}</button></div>
          <h4>${esc(c.title)}</h4>
          <p class="${c.hero && c.hero.replacesLead ? "sr" : "muted lead"}">${esc(c.lead)}</p></div></div>
        <div class="widget t-${c.tint || "blue"}">${hero(c.hero)}${inner}</div>
        <div class="pfoot"><button class="btn link small" data-why="${c.id}">${ICON.info}<span>Details and why this pick</span></button></div>
      </div></div>`;
  }

  // ---------- actions ----------
  function deckAction(kind) {
    const c = deckTop();
    if (!c) return;
    const top = $("#topcard");
    let logId = null;
    if (kind === "go") {
      let text;
      if (c.type === "choose") {
        const o = c.options.find((x) => x.id === state.choices[c.id]);
        if (!o) return;
        text = `${c.title.split(":")[0]}: ${o.name}`;
      } else text = `${c.go}: ${c.title}`;
      logId = addLog({ tier: "med", icon: "✓", text, why: `Approved in Your Move · ${c.space}.${c.final ? " " + c.final.doing : ""}`, ref: { kind: "deck", id: c.id } });
      if (c.final) holdFinal(logId, c);
    } else {
      addLog({ tier: "med", icon: "↷", text: `Skipped: ${c.title}`, why: "Stays in Your Move until its deadline, then follows its stated default.", undoable: false });
    }
    const finish = () => {
      state.deckOrder = state.deckOrder.filter((id) => id !== c.id);
      if (kind === "go") c.final ? showToast(c.final.doing, logId, UNDO_WINDOW_MS) : showToast("Done. You can undo this.", logId);
      render();
    };
    if (top && !reduceMotion()) { top.classList.add(kind === "go" ? "gone-r" : "gone-l"); setTimeout(finish, 230); }
    else finish();
  }

  function openWhy(id) {
    const c = DECK.find((x) => x.id === id);
    const paid = (c.options || []).filter((o) => o.paid);
    const sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.innerHTML = `<div class="panel">
      <div class="spread"><b>Why this pick</b><button class="btn link" data-close>Close</button></div>
      <div class="why">${esc(c.why)}</div>
      ${paid.length ? `<p class="small"><span class="pill paid">Paid placement</span> ${esc(paid.map((o) => o.name).join(", "))} paid to be shown. It is never the suggested option.</p>` : `<p class="small muted">No paid placements on this card.</p>`}
      ${facts(c.facts)}
      <p class="small muted">Your approval covers exactly what is shown. If the price, date or recipient changes, Muse asks again.</p>
    </div>`;
    sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest("[data-close]")) sheet.remove(); });
    screenEl.appendChild(sheet);
  }

  screenEl.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-route]");
    if (!t) return;
    const d = t.dataset;
    if (d.route) { state.route = d.route; return render(); }
    if (d.notif) {
      const n = LOCK_NOTIFS.find((x) => x.id === d.notif);
      state.notifs[n.id] = d.act === "go" ? "approved" : "skipped";
      if (d.act === "go") addLog({ tier: "low", icon: "↻", text: n.logText, why: "Notification from the daily batch. You approved it from the lock screen.", ref: { kind: "notif", id: n.id } });
      return render();
    }
    if ("batch" in d) { state.batchOpen = !state.batchOpen; return render(); }
    if (d.opt) { const [cid, oid] = d.opt.split(":"); state.choices[cid] = oid; return render(); }
    if (d.deck) return deckAction(d.deck);
    if (d.why) return openWhy(d.why);
    if ("resetDeck" in d) { state.deckOrder = DECK.map((c) => c.id); state.choices = {}; return render(); }
    if ("share" in d) { showToast("Sent the 3 options to the Friends chat to vote."); return render(); }
    if (d.detailOpt) { state.choices.dinner = d.detailOpt; return render(); }
    if ("faceid" in d) {
      state.flight = "scan"; render();
      setTimeout(() => {
        state.flight = "ok";
        addLog({ tier: "high", icon: "✈", text: "Booked Boston to Lisbon, $912", why: "Full review. Confirmed with Face ID.", undoable: false });
        if (SCREENS[state.i].id === "thread") render();
      }, 1000);
      return;
    }
    if ("ask" in d) { state.askedQ = true; render(); const b = $(".body", screenEl); if (b) b.scrollTop = b.scrollHeight; return; }
    if (d.routeGo) { state.route = d.routeGo; return go(SCREENS.findIndex((x) => x.id === "routing")); }
    if (d.autopilot) {
      if (d.autopilot === "on") { state.autopilot = true; addLog({ tier: "low", icon: "⚙", text: "Turned on autopilot for household reorders", why: "Up to $50 an order. 1 in 10 still comes to you as a spot-check.", ref: { kind: "autopilot" } }); }
      if (d.autopilot === "off") { state.autopilot = false; addLog({ tier: "low", icon: "⚙", text: "Turned off autopilot for household reorders", why: "You turned it off. Reorders come to you again.", undoable: false }); }
      if (d.autopilot === "later") showToast("Muse will not ask again for 30 days.");
      return render();
    }
    if (d.undo) {
      undoLog(d.undo);
      return render();
    }
    if (d.tier) {
      const [sid, k] = d.tier.split(":");
      const set = SETTINGS.find((x) => x.id === sid);
      const order = ["low", "med", "high"];
      if (set.floor && order.indexOf(k) < order.indexOf(set.floor)) { state.floorNote = sid; return render(); }
      state.tiers[sid] = k; state.floorNote = null;
      return render();
    }
    if (d.trap) { state.trap = d.trap === "reset" ? null : d.trap; return render(); }
    if ("critical" in d) { state.critical = !state.critical; return render(); }
    if (d.go) { go(SCREENS.findIndex((s) => s.id === d.go)); }
    if (d.toastUndo) { undoLog(d.toastUndo); state.toast = null; clearTimeout(showToast.t); return render(); }
  });

  screenEl.addEventListener("change", (e) => {
    if (e.target.id === "batchtime" && e.target.value) { state.batchTime = e.target.value; }
  });

  // swipe on the top deck card
  let drag = null;
  screenEl.addEventListener("pointerdown", (e) => {
    const card = e.target.closest("#topcard");
    if (!card || e.target.closest("button")) return;
    drag = { x: e.clientX, last: e.clientX, card };
    card.style.transition = "none";
    card.setPointerCapture(e.pointerId);
  });
  screenEl.addEventListener("pointermove", (e) => {
    if (!drag) return;
    drag.last = e.clientX;
    const dx = e.clientX - drag.x;
    drag.card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  });
  // Use the last move position: touch pointerup can report clientX 0.
  // A cancelled pointer (the browser took over the gesture) never acts.
  const endDrag = (e) => {
    if (!drag) return;
    const dx = drag.last - drag.x;
    const card = drag.card; drag = null;
    card.style.transition = ""; card.style.transform = "";
    if (e.type === "pointercancel") return;
    const c = deckTop();
    if (!c) return;
    if (dx > 90) {
      // Choosing always takes a tap: a swipe only confirms what you can see (R2).
      if (c.type === "choose" && !state.choices[c.id]) {
        showToast("Pick one first. Swipe right then confirms it.");
        render();
        const t = $("#topcard");
        if (t && !reduceMotion()) t.classList.add("nudge");
        return;
      }
      deckAction("go");
    } else if (dx < -90) deckAction("skip");
  };
  screenEl.addEventListener("pointerup", endDrag);
  screenEl.addEventListener("pointercancel", endDrag);

  // ---------- shell ----------
  function renderNotes() {
    const n = SCREENS[state.i].notes;
    notesEl.innerHTML = `<div class="small muted">Screen ${state.i + 1} of ${SCREENS.length}</div>
      <h2>${esc(n.h)}</h2>${n.p.map((x) => `<p>${esc(x)}</p>`).join("")}
      ${n.tags.length || n.qs.length ? `<div class="tags">${n.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}${(META_VIEW ? [] : n.qs).map((t) => `<span class="tag q">${esc(t)}</span>`).join("")}</div>` : ""}
      <h3>Evidence</h3><ul>${n.evidence.map((x) => `<li class="small">${esc(x)}</li>`).join("")}</ul>
      ${n.link ? `<a class="lablink" href="${n.link.href}">${esc(n.link.text)} →</a>` : ""}`;
  }
  function renderSteps() {
    $("#steps").innerHTML = SCREENS.map((s, k) => `<button class="${k === state.i ? "on" : ""}" data-step="${k}"><span class="n">${k + 1}</span><span class="t">${esc(s.title)}</span></button>`).join("");
  }
  function render() {
    const s = SCREENS[state.i];
    screenEl.innerHTML = views[s.id]() + (state.toast ? `<div class="toast"><span>${esc(state.toast.msg)}</span>${state.toast.logId ? `<button data-toast-undo="${state.toast.logId}">Undo</button>` : ""}</div>` : "");
    if (s.id === "thread") { const c = $(".chat", screenEl); if (c) c.scrollTop = c.scrollHeight; } // chats open at the newest message
    $("#count").textContent = `${state.i + 1} / ${SCREENS.length}`;
    $("#prev").disabled = state.i === 0;
    $("#next").textContent = state.i === SCREENS.length - 1 ? "Start over" : "Next";
  }
  function go(k) {
    state.i = (k + SCREENS.length) % SCREENS.length;
    state.toast = null;
    location.hash = SCREENS[state.i].id;
    renderSteps(); renderNotes(); render();
    screenEl.scrollTop = 0;
  }

  $("#steps").addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) go(+b.dataset.step); });
  $("#prev").addEventListener("click", () => go(state.i - 1));
  $("#next").addEventListener("click", () => go(state.i + 1));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, select, textarea")) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { const sh = $(".sheet", screenEl); if (sh) sh.remove(); return; }
    if (e.key === "ArrowRight") go(state.i + 1);
    if (e.key === "ArrowLeft") go(state.i - 1);
  });
  window.addEventListener("hashchange", () => {
    const k = SCREENS.findIndex((s) => s.id === location.hash.slice(1));
    if (k >= 0 && k !== state.i) go(k);
  });

  $("#concept-label").textContent = CONFIG.label(CONFIG.SURNAME);
  // On phones the app fills the space under the top bar and screen list.
  const fitPhone = () => {
    const top = $("#phone").getBoundingClientRect().top + window.scrollY;
    document.documentElement.style.setProperty("--chrome-h", `${Math.round(top)}px`);
  };
  window.addEventListener("resize", fitPhone);

  const start = SCREENS.findIndex((s) => s.id === location.hash.slice(1)) >= 0
    ? SCREENS.findIndex((s) => s.id === location.hash.slice(1))
    : (META_VIEW ? SCREENS.findIndex((s) => s.id === "deck") : -1);
  go(start >= 0 ? start : 0);
  fitPhone();
})();
