# Changelog

## v2.8 (Dec 10, 2026): review fixes

- **Thread screen:** the tab bar is hidden and the composer sits at the bottom, so "Confirm with Face ID" and the "Why this needs full review" box are no longer covered. The chat opens at the newest message, and the Dates row is gone because the route hero already shows the dates.
- **Metrics match the paper:**
  - North star: decision completion rate.
  - Business metric: incremental completed purchases per weekly user, against a holdout group.
  - Counter-metric: 7-day regret rate.
  - The old north star wording and guardrail list are removed.
- **Routing lab:** a line at the top says it is a test design, not yet run, and that results will come from 30 labelers.
- **Routing screen:** the score bars sit in two columns, so the "Sent to" result shows without scrolling in the desktop frame, including the flight's Full review.
- **Problem screen:** the Your Move chip shows from the start, so there is no empty gap under the chips.
- **Controls:** the time-critical toggle has a 44px tap target.
- **Favicon:** added (SVG with an ICO fallback), so first load has no 404.
- Assets are at `?v=3.0`. 118 checks pass.

## v2.7 (Dec 9, 2026): no course tags

- **Course tags removed:** the "Course Q1" and "Course Q3" tags are gone from the notes panel. The R1 to R7 rule tags and the topic tags (fairness, trust, who decides the stakes, differentiation) stay.

## v2.6 (Dec 9, 2026): routing lab

A new page, `lab.html`, tests the assumption a Muse PM would question first: can a model judge stakes?

- **The rubric and rule** are the same as screen 2, plus a round-up for unsure parts and a never-list check.
- **The test set:** 41 fictional tasks pre-scored by Claude Opus 5.5. Hard cases include:
  - a returnable $899 first-time purchase
  - a $35 parking ticket that can't be refunded
  - a group-chat message
  - a choice with one non-refundable option
  - three never-list items
- **Blind labeling** with export and import, so three labelers can be combined.
- **Results:** agreement, dangerous misses, over-cautious calls and a people-vs-model table.
- **Live scoring** with the user's own API key through the Anthropic SDK (`claude-opus-5-5`, structured JSON output, server-side refusal fallback).
- **Link:** screen 2's notes point to the lab.
- **Tests:** 7 new checks for the lab, 117 in total. Live scoring with a real key hasn't been run yet.

## v2.5 (Dec 8, 2026): app-real copy and consistent examples

- **No presentation text on app screens:**
  - "At most 5 at a time", "phase two", "A Space you built", the Spaces explainer and "Change batch time in Controls." moved to the notes panel.
  - Cards show their deadline ("Held until 9 PM tonight") instead of the tier name.
  - Settings, the thread and the log use plain words: Notification, Your Move, Full review. The explainer screens and the paper keep the design terms.
- **Examples now follow the prototype's own rules:**
  - **Job card:** it now only saves the role and drafts a note. Sending an application reaches someone new and can't be taken back, so by the routing rule and the never-list it would come back as a full review.
  - **Rental card:** the cancellation says "Rebooking would be at today's price." It no longer claims it can't be undone, which would have sent it to full review.
  - **Trap card:** it uses the deck's own dresses (navy midi, black slip dress).
  - **Paper towels:** kept on purpose. The lock-screen notes explain that low stakes should feel like nothing, and that the reorders build the autopilot track record.

## v2.4 (Dec 8, 2026): richer visuals

Maura found v2.3 bland, so the screens got more visual craft. Every visual is drawn from facts already on the card, so no new numbers or claims were added.

- **Card heroes:**
  - The fare card shows a boarding-pass route (BOS to SFO, $214 with $289 struck through).
  - The job card has a "6 of 7" match ring.
  - The rental card shows the two bookings as Cancel and Keep.
  - The thread review shows a BOS to LIS route.
- **Options:** restaurant thumbnails, and dress color swatches in navy, black and emerald.
- **Atmosphere:**
  - a soft violet and peach glow behind the header
  - an iridescent sheen on the pearl avatar
  - a gradient title on the problem screen
  - a lit primary button
- **Scenes:** a mountain wallpaper on the lock screen, and a cover image for the Winter Trip Space.
- **Course tags:** they now read "Course Q1" and "Course Q3". No names.
- **Caching:** CSS and JS links carry a version number, so updates show without a hard refresh.
- **iPhone 16 sizes:**
  - Tests run in Safari's engine at iPhone 16 (393 wide) and iPhone 16 Pro Max (440 wide). They replace iPhone 13.
  - The no-sideways-scroll check adds 393, 402 and 440.
  - Phone screenshots are 393 x 852.
  - Playwright has no iPhone 16 preset, so `scripts/devices.mjs` builds the sizes from its iPhone 15 preset.

## v2.3 (Dec 8, 2026): closer to Muse's look

Maura felt v2.2 wasn't sleek enough and didn't match Muse closely, so the phone UI was restyled against the reference screenshots. There is still no logo, wordmark, app icon or mascot, and no copy changed.

- **Type and spacing:** smaller, denser type like Muse. Page titles are 22px semibold, rows are 15px semibold with 13 to 14px gray detail, and dividers are hairlines.
- **Header:** a plain pearl avatar with the "Muse" pill. On the deck, the sliders button opens Controls.
- **Deck cards:** each card is laid out like a Muse feed post: an emoji, a status line, the title, then a tinted panel with a soft gradient edge holding the facts or options. A blue primary button and a footer link to the details complete the card. Progress is a row of short bars.
- **Status labels:** tiers show as a colored dot with text, like Goals' "Tracking". Suggested and Paid placement are small tags.
- **Lists:**
  - Routing tiers, Spaces, card options and interview quotes are now flat Muse-style rows.
  - The problem screen reads like Muse's intro sheets, with a "See how it works" button.
- **Lock screen:** a softer wallpaper and lighter glass action buttons.
- **Phones:** the page chrome around the app turns dark and slim, so the app fills the screen. The concept label stays visible.

## v2.2 (Dec 8, 2026): review fixes

From a devil's-advocate review of the proposal and prototype. The wording was agreed in `COPY-DRAFTS.md`.

- **Copy:**
  - The deck notes give the business case, and the card detail notes name the tradeoff of ad yield against trust.
  - The Others scale now reads "3 = a group, or someone new".
  - Screen 2 says unknown scores round up to the safer surface.
  - Notes now cover what happens to skipped batches and to more than five waiting items, why this is a tab and not part of Goals, and the evidence limits (one account audited, three interviews).
  - 6 PM is labeled a placeholder to test.
  - The dinner card now says what people said in the group chat, not their stored dietary notes.
  - The problem card shows the four places from the audit.
  - The Winter Trip Space lists "Trip day 1 dinner".
  - Screen 11 adds a North Star, a business metric and guardrails.
- **Undo window:** applying for a job or cancelling a booking waits 10 seconds ("Sending in 10 seconds. Undo"). After that, the log says it can't be undone.
- **Choose cards:** a swipe right only confirms an option you tapped. Without a pick, the card nudges and says "Pick one first."
- **Phones:** the app fills the screen below the top bar, Back and Next sit above the phone, and card buttons stay in view.
- **Meta reader link:** `?view=meta` opens on the deck and hides the course-question tags.
- **Link preview:** Open Graph tags, so a shared link shows the deck screenshot.

## v2.1 (Dec 7, 2026): Muse design language

At Maura's request, the phone screens now look as if Your Move lives inside the Muse app. This replaces the spec's "generic styling" rule (section 5.1) with a narrower one: no logo, wordmark, app icon or mascot.

- **App chrome:** dark theme, round glass header buttons, a centered assistant avatar with a "Muse" name pill (a plain gradient orb, not the mascot), and a floating pill tab bar with Your Move added as a new tab with a waiting-count badge.
- **Screens:**
  - Deck cards get a thin gradient edge, like Muse feed cards.
  - Card detail and Controls are bottom sheets in the style of Muse Settings.
  - The thread uses chat bubbles and a message composer.
  - Spaces uses emoji list rows.
  - The lock screen uses iOS-style glass notifications with a generic app icon and a "Sent now" label in the style of iOS time-sensitive alerts.
- **Unchanged:**
  - All copy and data are still the spec's fictional content. Nothing comes from the reference screenshots.
  - The page around the phone (top bar, screen list, notes panel) keeps its light presentation style.
  - Tier colors still come with text labels, and contrast was checked for the dark theme.

## v2 (Dec 2026)

Changes from the build spec, section 9, in order:

1. **Lock screen:** low-stakes items now arrive in one daily batch ("Your Move · Daily batch, 6:00 PM") that expands on tap. The fare alert is pinned on top as a time-critical item with "Sent now: fare hold ends at 9 PM". There's a "+ 4 decisions in Your Move" link and the line "Change batch time in Controls."
2. **Routing:** the frequency scores are fixed (1 = routine, 3 = first time), the total shows as "Score N of 15", irreversible tasks show "Can't be undone, so it always goes to a full review.", and a footnote labels the cut-offs as a hypothesis. The tier is computed from the scores with the spec's rule.
3. **Deck:** undo from the toast or the log brings the card back to the top of the stack. The dinner card has "Share with the group" (a phase-two toast). The dress card shows "Over your $150 budget" in red. Suggested and Paid placement are pills.
4. **Problem screen:** added the "From interviews with 3 Muse users" quotes card and the chips-collapse animation. The hash is now `#problem` (it was `#cover`).
5. **Card detail:** added "How Muse ranked these" (dietary fit 40%, price 25%, distance 20%, past ratings 15%, sponsored 0%) and "Paid placement never changes the ranking."
6. **Thread review:** added "Why this needs full review" with the 13-point breakdown and a link back to routing, a working "Ask a question" reply, and a 1-second Face ID scan.
7. **Autopilot:** added the track-record row, "8 of 8 approved as is".
8. **Activity log:** added the seed entry "Spot-check: reorder of trash bags, $14, sent to you for review".
9. **Controls:** Flights and hotels can't move below Your Move card, and the inline note says why. Added a Delivery section with the daily batch time and a "Send time-critical items right away" toggle.
10. **New screen 11 (`#test`):** a planned 2x2 test (swipe stack vs inbox list, crossed with approve a default vs choose among options), with the metric, guardrails, trap card and a "Try the trap" demo. It shows no results.
11. **Label:** the surname lives in one constant, `CONFIG.SURNAME` in `data.js`.
12. **Everything else from v1 is kept.**

### Fixes and additions beyond section 9
- **Touch swipe fix:** on phones, a right swipe could be cancelled or read as a skip. Touch pointerup reported position 0, and the card's scroll area let the browser take over the gesture.
- **Accessibility:** visible keyboard focus, motion off under `prefers-reduced-motion`, 44px tap targets, no text under 12px, darker label text on the soft tier colors for contrast, arrow keys ignored inside form fields, and Escape closes the detail sheet.
- **Desktop layout:** the phone frame shrinks slightly on shorter windows so Back and Next stay visible at 1440 x 900.
- **Tooling:** `npm test` runs a Playwright click-through and `npm run screenshots` regenerates `/screenshots`.

### Judgment calls (spec section 13)
- **v1 copy that didn't match the spec now uses the spec's facts:** "at least 6 tasks" (v1 said "4 of the 8"), no mention of a survey, and no claim that the format test was run.
- **Screen 11 notes say "At full scale" instead of "For Meta",** so the word Meta appears only in the disclaimer.
- **Delivery settings feed the lock screen.** The chosen batch time appears in the batch header and item copy. Turning off time-critical items holds the fare alert inside the batch.
- **Undo reverses the action.** Undoing a lock-screen approval in the log resets that notification. Turning autopilot off adds a log entry with no undo.
- **"Ask a question" adds a short user bubble** ("Is the change fee per person?") before Muse's canned reply.
- **The skipped icon in the log is "↷"** instead of a dash character.
