# Your Move: demo prototype

A clickable concept prototype for **Your Move**, a proposed feature for the Muse AI agent app. Your Move gathers every decision the agent needs from the user into one place, and sends each decision to the lightest surface that is safe for its stakes.

> Student concept, HBS Product Management course, December 2026. Not affiliated with or endorsed by Meta. All people, places, amounts and companies in the prototype are fictional.

**Live demo:** https://mauralexandrina.github.io/your-move-demo/

Link to a single screen with its hash, for example `#deck` or `#test`. For readers outside the course, https://mauralexandrina.github.io/your-move-demo/?view=meta opens on the deck and hides the course-question tags.

## Screens (11)
| # | Hash | Screen | What it shows |
|---|---|---|---|
| 1 | `#problem` | The problem | Decisions are scattered across chat, side chats, Goals, Ideas and dashboards. Interview quotes. |
| 2 | `#routing` | Stakes set the surface | Each task is scored 1 to 3 on money, reversibility, others, time pressure and frequency, then routed. Irreversible always goes to full review. |
| 3 | `#lock` | Low stakes: one tap | Lock-screen notifications in one predictable daily batch. Only time-critical items are sent right away. |
| 4 | `#deck` | Medium stakes: Your Move | A deck of at most 5 cards. Swipe or tap, and undo puts the card back. |
| 5 | `#detail` | Card detail | Why this pick, how Muse ranked the options, paid-placement labels, and what the approval binds to. |
| 6 | `#thread` | High stakes: full review | A non-refundable flight: score breakdown, Ask a question, Face ID. It never defaults to yes. |
| 7 | `#autopilot` | Earned autopilot | Phase two: an offer after an 8 of 8 track record, with written conditions and spot-checks. |
| 8 | `#log` | Activity log and undo | Every action with its surface, its reason and an undo. |
| 9 | `#controls` | You decide the stakes | Move categories between tiers (with an irreversible floor), set delivery, and keep a never-list. |
| 10 | `#spaces` | Works with Spaces | Spaces organize by topic, and Your Move organizes by what needs you. |
| 11 | `#test` | How we'd test it | A planned 2x2 test of format vs call to action, with a trap-card demo. Not yet run. |

## Routing lab
**https://mauralexandrina.github.io/your-move-demo/lab.html** tests the riskiest assumption behind Your Move: that a model can judge a task's stakes well enough to pick the surface.

- **The test set:** 41 fictional agent tasks (`lab-data.js`), a third of them deliberately hard, pre-scored by Claude Opus 5.5 on the five-part rubric.
- **Routing:** the same rule as screen 2. Unsure parts round up, and never-list tasks are refused.
- **Blind labeling:** people label each task without seeing the model's answer. They can export and import label files, so three labelers can be combined by majority, with a tie going to the safer surface.
- **Results:** agreement, dangerous misses (the model chose a lighter surface than people), over-cautious calls, never-list catches and a people-vs-model table.
- **Live scoring:** with your own Anthropic API key, any new task is scored live by `claude-opus-5-5` through the official SDK. The key stays in the browser tab.

The phone screens follow the Muse app's design language (dark theme, avatar header, floating tab bar) so the concept reads as part of the app, but they use no Muse logo, app icon or mascot.

The notes panel beside each screen names the design rules (R1 to R7) and the course questions it answers.

## Run it
There's no build step and the site has no runtime dependencies. Open `index.html` in a browser, or serve the folder:

```
npm run serve        # http://127.0.0.1:8080/
```

Tooling for checks (needs Node 18+):

```
npm install
npx playwright install chromium webkit
npm test             # Playwright click-through of all 11 screens (desktop, touch, iPhone 16 and 16 Pro Max)
npm run screenshots  # regenerates /screenshots
```

It deploys with GitHub Pages from the `main` branch root.

## Files
- `index.html`: page shell
- `styles.css`: layout, phone UI and accessibility rules
- `data.js`: all screen content, cards, notes and annotations. Edit wording here. The surname in the student-concept label is `CONFIG.SURNAME` at the top.
- `lab.html`, `lab.js`, `lab.css`, `lab-data.js`: the routing lab and its test set
- `app.js`: rendering, routing rule, interactions, swipe, undo and the activity log
- `scripts/devices.mjs`: iPhone 16, 16 Pro and 16 Pro Max sizes for the tests (Playwright has presets only up to iPhone 15)
- `scripts/serve.mjs`: a tiny static server with no dependencies
- `scripts/clickthrough.mjs`: the Playwright click-through (`npm test`)
- `scripts/screenshots.mjs`: phone (393 x 852 at 2x, iPhone 16 size) and desktop (1440 x 900) PNGs per screen
- `screenshots/`: generated images, named `01-problem-phone.png`, `01-problem-desktop.png` and so on

## How it was built (Claude Code)
The whole prototype was built with Claude Code, Anthropic's coding agent, from a written build spec. The spec draws on the project's research: a task audit of a real Muse account, three interviews with current users, and an analysis of approval queues in other products (Ramp, Expensify, card fraud alerts, Apple Ask to Buy, Amazon Subscribe & Save, Instacart, GitHub reviews).

- **v1:** Claude Code built screens 1 to 10 as a plain HTML, CSS and JS site with no build step.
- **v2:** Claude Code read the spec, summarized it back for approval, then made each change in section 9 as its own commit (see `CHANGELOG.md` and the git history). It then wrote a Playwright click-through that runs in Chromium (desktop and touch) and WebKit (iPhone), and fixed what the run found, including a touch-swipe bug. It also scanned the copy for em dashes and branding, and generated the screenshots.

Every number in the prototype comes from the spec, which matches the paper's sources.
