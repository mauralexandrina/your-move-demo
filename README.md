# Your Move: demo prototype

A clickable concept prototype for **Your Move**, a proposed Meta Muse feature that collects every task the AI agent needs from the user in one place, and sends each task to the lightest surface that is safe for its stakes.

> Student concept by Maura, HBS Product Management course, December 2026. Not affiliated with or endorsed by Meta. All people, places and amounts in the prototype are fictional.

## What it shows (10 screens)
1. **The problem:** decisions are scattered across chat, side chats, Goals, Ideas and dashboards.
2. **Stakes set the surface:** each task is scored on money, reversibility, impact on others, time pressure and frequency, then routed.
3. **Low stakes:** one-tap lock-screen notifications that go ahead after notice.
4. **Medium stakes:** the Your Move deck, at most five cards, swipe or tap.
5. **Card detail:** why this pick, paid-placement labels, and an approval that binds to the exact plan.
6. **High stakes:** full thread review with Face ID; never defaults to yes.
7. **Earned autopilot (phase two):** starts with reorders and subscriptions, with written conditions and spot-checks.
8. **Activity log:** every action with its reason and an undo.
9. **Controls:** move a category between tiers; a never-list nothing can unlock.
10. **Works with Spaces:** Spaces organize by topic; Your Move organizes by what needs you.

The side panel on each screen names the design rule (R1 to R7) and the course question it answers.

## Run it
No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```
npx http-server .
```

It is deployed with GitHub Pages from the `main` branch.

## Files
- `index.html`: page shell
- `styles.css`: layout and phone UI
- `data.js`: all screen content, cards and annotations (edit wording here)
- `app.js`: rendering, interactions, swipe, undo and activity log

## How it was built
Built with Claude Code from the project's research: a task audit of a real Muse account, three user interviews, and a teardown of approval queues (Ramp, Expensify, card fraud alerts, Apple Ask to Buy). A separate test-mode prototype measured card format against call to action.
