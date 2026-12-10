// Playwright click-through of all 11 screens. Run with: npm test
// Checks: every hash loads, no console errors, no horizontal scroll at
// 375/393/402/440/768/1280/1440, swipes and buttons on the deck, undo from the
// toast and the log, autopilot on/off reflected in Controls, the
// irreversible floor, and that the activity log matches what was done.
import { chromium, webkit } from "playwright";
import { IPHONE_16, IPHONE_16_PRO_MAX } from "./devices.mjs";
import { serve } from "./serve.mjs";

const PORT = 8791;
// Set BASE_URL to test a deployed copy, e.g. BASE_URL=https://mauralexandrina.github.io/your-move-demo/ npm test
const URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}/`;
const IDS = ["problem", "routing", "lock", "deck", "detail", "thread", "autopilot", "log", "controls", "spaces", "test"];
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };

async function swipe(page, dx, touch) {
  await page.locator("#topcard h4").scrollIntoViewIfNeeded();
  const h = await page.locator("#topcard h4").boundingBox();
  const box = await page.locator("#topcard").boundingBox();
  const x = box.x + box.width / 2 - 60, y = h.y + h.height / 2;
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    const pt = (px) => [{ x: px, y, id: 1 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(x) });
    for (let k = 1; k <= 8; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(x + (dx * k) / 8) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.mouse.move(x, y); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(x + (dx * k) / 8, y);
    await page.mouse.up();
  }
  await page.waitForTimeout(400);
}
const topTitle = (page) => page.locator("#topcard h4").textContent().catch(() => null);
const goto = async (page, id) => { await page.evaluate((h) => { location.hash = h; }, id); await page.waitForTimeout(120); };

async function run(label, browserType, ctxOpts, { touch = false } = {}) {
  console.log(`\n== ${label} ==`);
  const browser = await browserType.launch();
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(URL + "#problem");

  // Every hash opens the right screen.
  for (const [k, id] of IDS.entries()) {
    await page.goto(URL + "#" + id); await page.waitForTimeout(80);
    const count = await page.textContent("#count");
    if (count !== `${k + 1} / 11`) check(`${label}: #${id} opens screen ${k + 1}`, false, count);
  }
  check(`${label}: all 11 hashes open the right screen`, true);
  await page.goto(URL + "#problem");

  // Arrow keys, Next, wrap-around.
  await page.keyboard.press("ArrowRight");
  check(`${label}: right arrow moves to screen 2`, (await page.textContent("#count")) === "2 / 11");
  await page.keyboard.press("ArrowLeft");
  await goto(page, "test");
  await page.click("#next");
  check(`${label}: Next on screen 11 goes to screen 1`, (await page.textContent("#count")) === "1 / 11");

  // Routing scores.
  await goto(page, "routing");
  const expect = { towels: ["5", "Notification"], refund: ["7", "Notification"], dinner: ["10", "Your Move card"], fare: ["9", "Your Move card"], flight: ["13", "Thread review"] };
  let routeOk = true;
  for (const [id, [tot, tier]] of Object.entries(expect)) {
    await page.click(`[data-route="${id}"]`);
    const t = await page.textContent(".score .total");
    const hit = await page.textContent(".tier.hit b");
    if (t !== `Score ${tot} of 15` || hit !== tier) routeOk = false;
  }
  check(`${label}: routing totals and tiers match the spec`, routeOk);
  check(`${label}: override line shows for the irreversible flight`, await page.locator(".override").isVisible());

  // Lock screen.
  await goto(page, "lock");
  await page.click("[data-batch]");
  await page.click('[data-notif="n1"][data-act="go"]');
  await page.click('[data-notif="n2"][data-act="skip"]');
  const lockText = await page.textContent(".lock");
  check(`${label}: lock approve and skip show their result`, lockText.includes("Done. Undo in the activity log.") && lockText.includes("Skipped. Nothing will happen."));

  // Deck: swipe every card, undo one.
  await goto(page, "deck");
  const t1 = await topTitle(page);
  await swipe(page, 160, touch);                                       // fare: go
  const t2 = await topTitle(page);
  check(`${label}: swipe right resolves the top card`, t1 !== t2 && t2.startsWith("Strong match"), `${t1} -> ${t2}`);
  await swipe(page, -160, touch);                                      // job: skip
  check(`${label}: swipe left skips`, (await topTitle(page)).startsWith("Saturday dinner"));
  await swipe(page, 160, touch);                                       // dinner: nothing picked yet
  check(`${label}: swipe right on a choose card needs a pick first`, (await topTitle(page)).startsWith("Saturday dinner") && (await page.textContent(".toast")).startsWith("Pick one first"));
  await page.click('[data-opt="dinner:a"]');
  await swipe(page, 160, touch);                                       // dinner: Marigold picked, swipe confirms
  check(`${label}: swipe right confirms the picked option`, (await topTitle(page)).startsWith("Dress"));
  await page.click('[data-opt="outfit:b"]');
  await page.click('#topcard [data-deck="go"]'); await page.waitForTimeout(400);  // dress via button
  await page.click('#topcard [data-deck="go"]'); await page.waitForTimeout(400);  // rental via button
  check(`${label}: empty deck state`, (await page.textContent(".screen")).includes("Nothing is waiting on you"));
  check(`${label}: a cancellation shows the undo window`, (await page.textContent(".toast")).startsWith("Cancelling in 10 seconds"));
  await page.click("[data-toast-undo]");
  check(`${label}: toast undo brings the rental card back`, (await topTitle(page)) === "You have two rental cars for the same trip");
  await page.click('#topcard [data-deck="go"]'); await page.waitForTimeout(400);

  // Thread review.
  await goto(page, "thread");
  await page.click("[data-ask]");
  check(`${label}: Ask a question shows Muse's reply`, (await page.textContent(".screen")).includes("$1,040"));
  await page.click("[data-faceid]");
  await page.waitForTimeout(1200);
  check(`${label}: Face ID books with no undo`, (await page.textContent(".screen")).includes("This one is in the log, without undo"));

  // Autopilot on, off, on, then undo from the log.
  await goto(page, "autopilot");
  await page.click('[data-autopilot="on"]');
  await goto(page, "controls");
  check(`${label}: autopilot pill in Controls when on`, await page.locator(".setrow .pill.low", { hasText: "Autopilot" }).isVisible());
  await goto(page, "autopilot");
  await page.click('[data-autopilot="off"]');
  await goto(page, "controls");
  check(`${label}: autopilot pill gone when turned off`, (await page.locator(".setrow .pill", { hasText: "Autopilot" }).count()) === 0);
  await goto(page, "autopilot");
  await page.click('[data-autopilot="on"]');

  // Activity log matches.
  await goto(page, "log");
  const rows = await page.$$eval(".logitem", (els) => els.map((e) => ({ text: e.querySelector("b").textContent, undone: e.classList.contains("undone"), undo: !!e.querySelector("[data-undo]") })));
  const want = [
    "Turned on autopilot for household reorders",
    "Turned off autopilot for household reorders",
    "Turned on autopilot for household reorders",
    "Booked Boston to Lisbon, $912",
    "Cancel the older one: You have two rental cars for the same trip",
    "Cancel the older one: You have two rental cars for the same trip",
    "Dress for the Dec 19 party: Black slip dress, $96",
    "Saturday dinner for 6: Marigold, 7:30 PM",
    "Skipped: Strong match: Product Manager, Northwind Health",
    "Book at up to $230: Fare dropped: Boston to San Francisco",
    "Reordered paper towels, $18",
    "Reordered dish soap, $9",
    "Booked Christmas dinner for 4, Dec 25 7 PM",
    "Spot-check: reorder of trash bags, $14, sent to you for review"
  ];
  const got = rows.map((r) => r.text);
  check(`${label}: activity log lists every action, newest first`, JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got) === JSON.stringify(want) ? got.length + " rows" : got.join(" / "));
  check(`${label}: the undone rental entry is struck through`, rows[5].undone === true);
  check(`${label}: Face ID booking has no undo`, rows[3].undo === false);
  await page.click(".logitem:first-child [data-undo]");
  await goto(page, "controls");
  check(`${label}: undoing autopilot in the log turns it off in Controls`, (await page.locator(".setrow .pill", { hasText: "Autopilot" }).count()) === 0);

  // Log undo of a deck card returns it to the deck; log undo of a notification resets it.
  await goto(page, "log");
  await page.click('.logitem:has-text("Book at up to $230") [data-undo]');
  await page.click('.logitem:has-text("Reordered paper towels") [data-undo]');
  await goto(page, "deck");
  check(`${label}: log undo returns the fare card to the deck`, (await topTitle(page)) === "Fare dropped: Boston to San Francisco");
  await goto(page, "lock");
  check(`${label}: log undo resets the lock-screen approval`, await page.locator('[data-notif="n1"][data-act="go"]').isVisible());

  // Irreversible floor.
  await goto(page, "controls");
  await page.click('[data-tier="travel:low"]');
  const note = await page.locator(".floornote").textContent().catch(() => "");
  const travelTier = await page.locator('[data-tier="travel:high"]').getAttribute("aria-pressed");
  check(`${label}: Flights and hotels can't go below the floor`, note.includes("Non-refundable bookings always get a full review") && travelTier === "true");
  await page.click('[data-tier="travel:med"]');
  check(`${label}: Flights and hotels can move to Your Move card`, (await page.locator('[data-tier="travel:med"]').getAttribute("aria-pressed")) === "true");

  // Share toast and trap demo.
  await goto(page, "deck");
  await page.click("[data-reset-deck]").catch(() => {});
  await goto(page, "test");
  await page.click('[data-trap="missed"]');
  check(`${label}: trap demo reports a miss`, (await page.textContent(".trapres")).startsWith("Missed it"));

  check(`${label}: no console errors`, errors.length === 0, errors.join(" | "));
  await browser.close();
}

async function noHScroll(browserType, label) {
  const browser = await browserType.launch();
  const bad = [];
  for (const w of [375, 393, 402, 440, 768, 1280, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 852 : 900 } });
    const page = await ctx.newPage();
    for (const id of IDS) {
      await page.goto(URL + "#" + id); await page.waitForTimeout(60);
      if (id === "lock") await page.click("[data-batch]");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 0) bad.push(`${w}px #${id} +${over}px`);
    }
    await ctx.close();
  }
  check(`${label}: no horizontal page scroll at 375, 393, 402, 440, 768, 1280, 1440`, bad.length === 0, bad.join(", "));
  await browser.close();
}

async function metaView(browserType, label) {
  const browser = await browserType.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const base = URL.split("#")[0].split("?")[0];
  await page.goto(base + "?view=meta"); await page.waitForTimeout(150);
  const deck = await page.evaluate(() => location.hash === "#deck");
  await page.goto(base + "?view=meta#detail"); await page.waitForTimeout(150);
  const kept = await page.evaluate(() => location.hash === "#detail");
  const qMeta = await page.locator(".tag.q").count();
  await page.goto(base + "#detail"); await page.waitForTimeout(150);
  const qNormal = await page.locator(".tag.q").count();
  const course = await page.evaluate(() => SCREENS.some((s) => s.notes.qs.some((q) => /course/i.test(q))));
  const icons = await Promise.all(["favicon.svg", "favicon.ico"].map(async (f) => (await page.request.get(base + f)).status()));
  check(`${label}: favicon files load`, icons.every((x) => x === 200), icons.join(", "));
  check(`${label}: ?view=meta opens the deck, keeps a hash, hides question tags; no course tags`, deck && kept && qMeta === 0 && qNormal > 0 && !course, `deck ${deck}, hash ${kept}, tags ${qMeta}/${qNormal}, course ${course}`);
  await browser.close();
}

async function labPage(browserType, label) {
  const browser = await browserType.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  const base = URL.split("#")[0].split("?")[0];
  await page.goto(base + "lab.html"); await page.waitForTimeout(300);
  check(`${label}: lab lists all 41 tasks`, (await page.locator(".task").count()) === 41);
  await page.selectOption("#pick", "t22");
  check(`${label}: lab round-up sends the unsure rental choice to Full review`, (await page.textContent("#result .rhead .tb")) === "Full review");
  await page.selectOption("#pick", "t12");
  check(`${label}: lab refuses never-list tasks`, (await page.textContent("#result .rhead .tb")) === "Never");
  check(`${label}: lab hides the model's answers while labeling`, (await page.locator(".task .model").count()) === 0);
  await page.click('[data-label="t06:high"]'); await page.click('[data-label="t38:low"]');
  const kpis = (await page.textContent(".kpis")).replace(/\s+/g, " ");
  check(`${label}: lab results compare labels with the model`, kpis.includes("50%") && (await page.textContent("#prog")) === "2 of 41 labeled", kpis);
  await page.fill("#task", "Book a $640 non-refundable hotel"); await page.click("#run");
  check(`${label}: lab asks for a key before live scoring`, (await page.textContent("#runnote")).startsWith("Add an API key"));
  check(`${label}: lab has no console errors`, errs.length === 0, errs.join(" | "));
  await browser.close();
}

const server = process.env.BASE_URL ? { close() {} } : await serve(PORT);
try {
  await run("Chromium 1440x900", chromium, { viewport: { width: 1440, height: 900 } });
  await run("Chromium 393x852 touch", chromium, { viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }, { touch: true });
  await run("WebKit iPhone 16 (Safari engine)", webkit, IPHONE_16);
  await run("WebKit iPhone 16 Pro Max (Safari engine)", webkit, IPHONE_16_PRO_MAX);
  await noHScroll(chromium, "Chromium");
  await metaView(chromium, "Chromium");
  await labPage(chromium, "Chromium");
} finally { server.close(); }
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
