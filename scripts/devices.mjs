// iPhone 16 family. Playwright 1.49 ships presets only up to iPhone 15, so
// these reuse the iPhone 15 preset (Safari user agent, 3x, touch) with the
// iPhone 16 screen sizes. The page viewport subtracts Safari's bars the same
// way Playwright's iPhone 15 preset does (852 screen -> 659 viewport).
import { devices } from "playwright";

const base = devices["iPhone 15"];
const bars = base.screen.height - base.viewport.height;
const phone = (width, height) => ({ ...base, screen: { width, height }, viewport: { width, height: height - bars } });

export const IPHONE_16 = phone(393, 852);
export const IPHONE_16_PRO = phone(402, 874);
export const IPHONE_16_PRO_MAX = phone(440, 956);
