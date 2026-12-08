// Generates one PNG per screen into /screenshots. Run with: npm run screenshots
//   NN-<id>-phone.png    393 x 852 at 2x, iPhone 16 size (no phone frame, as on a real phone)
//   NN-<id>-desktop.png  1440 x 900, the three-column view
// A few screens are put into a more telling state first (batch open,
// ranking expanded) so the appendix shows the v2 additions.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const PORT = 8793;
const OUT = fileURLToPath(new URL("../screenshots/", import.meta.url));
const IDS = ["problem", "routing", "lock", "deck", "detail", "thread", "autopilot", "log", "controls", "spaces", "test"];
const PREP = {
  lock: async (p) => { await p.click("[data-batch]"); },
  detail: async (p) => { await p.click(".rank summary"); },
};
const SIZES = {
  phone: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

await mkdir(OUT, { recursive: true });
const server = await serve(PORT);
const browser = await chromium.launch();
try {
  for (const [kind, opts] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ ...opts, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    for (const [k, id] of IDS.entries()) {
      await page.goto(`http://127.0.0.1:${PORT}/#${id}`);
      await page.waitForTimeout(150);
      if (PREP[id]) { await PREP[id](page); await page.waitForTimeout(150); }
      await page.evaluate(() => { document.querySelectorAll(".screen, .body, .lock, .cover").forEach((el) => { el.scrollTop = 0; }); window.scrollTo(0, 0); });
      const file = `${OUT}${String(k + 1).padStart(2, "0")}-${id}-${kind}.png`;
      await page.screenshot({ path: file });
      console.log("wrote", file.replace(OUT, "screenshots/"));
    }
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
