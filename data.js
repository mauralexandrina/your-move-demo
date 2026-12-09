// Content for the Your Move demo. All people, places and amounts are fictional,
// adapted from real Muse tasks and user interviews with details changed.

// Edit SURNAME here: it fills the student-concept label on every view.
const CONFIG = {
  SURNAME: "Alexandrina",
  label: (surname) => `Student concept by Maura ${surname}, HBS Product Management. Not affiliated with Meta.`
};

const USER = { name: "Dana" };

const QUOTES = ["Everything is in the main chat.", "Splitting things into side chats takes too much effort.", "Notifications come at random times."];

const SCREENS = [
  {
    id: "problem", title: "The problem",
    notes: {
      h: "Muse finishes the work, then stalls on you",
      p: [
        "In a task audit of a real Muse account, at least 6 tasks that needed the user appeared on two or more surfaces at once, and the same task asked for different things on different surfaces. Feed cards had one button, push notifications were reports rather than requests, and 3 of the 5 visible approval requests had expired without notice.",
        "In 3 interviews, current users said everything lands in the main chat, splitting work into side chats takes too much effort, and notifications come at unpredictable times. Each of the three interviewees described a main use that ends in a decision Muse can't make for them.",
        "This started as the Daily Five. The audit and interviews turned it into a routing problem, not a feed. The findings are directional: one account and three interviews told us what to build and what to test, not how big the effect will be."
      ],
      tags: [], qs: [],
      evidence: ["Task audit of a real Muse account (Dec 2026)", "3 interviews with current Muse users"]
    }
  },
  {
    id: "routing", title: "Stakes set the surface",
    notes: {
      h: "Each task goes to the lightest surface that is safe for it",
      p: [
        "Muse scores every waiting task on five parts: money, reversibility, impact on others, time pressure and how often it happens. The score picks the surface.",
        "Low and reversible: a one-tap notification. Medium: a decision card in Your Move. High or irreversible: a full review in the thread. The override matters more than the sum: anything that can't be undone always gets a full review. Tap a task to see where it lands.",
        "The biggest risk is Muse misreading the stakes, for example treating a non-refundable fare as refundable. So unknowns round up a tier, and Muse checks the refund policy again at the moment you approve. If it changed, the approval is void and the card comes back (R3)."
      ],
      tags: ["Stakes set the surface"], qs: ["Course Q1"],
      evidence: ["Same 1 to 3 scale used in the task audit and interviews", "Cut-offs are a hypothesis we would test, not a rule"],
      link: { href: "lab.html", text: "Test it: can AI judge the stakes? 41 tasks, blind labels" }
    }
  },
  {
    id: "lock", title: "Low stakes: one tap",
    notes: {
      h: "Low-stakes, reversible tasks go ahead after notice, at a time you can predict",
      p: [
        "Interviewees said notifications come at random times. Your Move sends decisions in one daily batch, at 6 PM by default (a placeholder we would test), so Dana knows when to look. Only time-critical items are sent right away, and each one says why it couldn't wait.",
        "Each item carries what, how much, when and what Muse will do. A reversible task goes ahead unless Dana skips. Tap the batch to open it, then try Skip or Approve. The batch time is a setting in Controls.",
        "The paper towels are boring on purpose. Low stakes should feel like nothing, and these routine reorders are the track record that later earns autopilot (screen 7). The refund follow-up beside them shows Muse doing real work for Dana.",
        "If Dana skips the batch, nothing silent happens to anything that matters. Reversible items follow their stated default. Everything else waits, comes back in the next batch with its deadline shown, and after two skipped batches Muse sends one reminder."
      ],
      tags: ["R1 Silence follows reversibility", "R2 Everything needed to decide", "R4 Deadline and default"],
      qs: ["Course Q1", "Course Q3: call to action"],
      evidence: ["Analogs: Amazon Subscribe & Save, card fraud alerts", "Interviews: notifications arrive sporadically"]
    }
  },
  {
    id: "deck", title: "Medium stakes: Your Move",
    notes: {
      h: "One deck for everything waiting on you, at most five",
      p: [
        "Medium-stakes tasks are batched into one deck with a recommended option. Two kinds of card: approve Muse's plan, or choose among options with one marked Suggested.",
        "A short stack fits decisions: a small, bounded set that can be finished in one sitting on a phone. It is not a Stories-style feed. The format follows the shape of a decision, and it ends when nothing is waiting.",
        "Swipe right to go ahead, left to skip, or use the buttons. Choosing among options always takes a tap first. Undo puts the card back on top. For a send or a cancellation, undo means Muse waits a few seconds before acting, like undo send in email. If more than five things are waiting, the deck shows the five with the nearest deadlines. Each card shows its deadline where the tier name would be, because that is what Dana needs to know. Sharing the dinner options with the group is a phase-two idea.",
        "The job card only saves the role and drafts a note. Sending an application reaches someone new and can't be taken back, so by the routing rule and the never-list it would come back as a full review. The rental cancellation stays here because the newer booking remains. Undoing it would mean rebooking, which costs something but is possible.",
        "Why Meta builds this: Muse already does the legwork on tasks that end in a purchase or a booking. Every task that stalls on \"waiting on you\" is a transaction that never happens. Your Move turns more of that work into completed tasks, and completed tasks are where Muse can earn transaction fees."
      ],
      tags: ["R6 Batch with a recommendation", "R4 Deadline and default"],
      qs: ["Course Q3"],
      evidence: ["Format and call to action are tested separately (see screen 11)"]
    }
  },
  {
    id: "detail", title: "Card detail",
    notes: {
      h: "Why this pick, and what the approval binds to",
      p: [
        "Every recommendation shows its reasoning, how the options were ranked, and labels any paid placement. A paid placement never changes the ranking and is never the suggested option.",
        "The approval binds to the exact plan. The price shown is a ceiling: if the price, date or recipient changes, the approval is void and the card comes back. Your pick here syncs with the deck.",
        "The tradeoff is ad yield against trust. A paid slot could earn more if it were ranked or suggested. We keep it labeled and never suggested, because one sponsored pick that turns out badly costs more trust than the slot earns. Paid placement is sold as visibility on the card, not as a recommendation."
      ],
      tags: ["R2 Everything needed to decide", "R3 Approval binds to the plan", "R5 Reasoning shown"],
      qs: ["Fairness of AI recommendations"],
      evidence: ["Analogs: Ramp Policy Agent reasoning, GitHub stale reviews, Subscribe & Save price cap"]
    }
  },
  {
    id: "thread", title: "High stakes: full review",
    notes: {
      h: "Irreversible actions never default to yes",
      p: [
        "A $912 non-refundable flight goes to a full review in the thread. No timer, no one-tap path, confirm with Face ID. If Dana does nothing, nothing is booked.",
        "The card shows why it landed here: it scores 13 of 15, and it can't be undone, which on its own sends it to a full review."
      ],
      tags: ["R1 Irreversible defaults to no"], qs: ["Course Q1"],
      evidence: ["Analogs: Apple Ask to Buy (expires to no), card fraud alerts", "ChatGPT Wallet asks for Face ID on every purchase"]
    }
  },
  {
    id: "autopilot", title: "Earned autopilot",
    notes: {
      h: "Phase two: autonomy earned from a track record",
      p: [
        "The sequence is See, then Decide, then Delegate. Your Move shows what is waiting, cards make each decision cheap, and autopilot takes over one category at a time, once it is earned.",
        "It starts with household reorders and subscription renewals, not purchases in general, because rivals are tightening purchase approvals. Autopilot comes with written conditions, a cap, a random spot-check and the activity log. Muse today only offers \"Ask for some actions\" or \"Always ask\"."
      ],
      tags: ["R5 Conditions, spot-check, audit log"], qs: ["Course Q1"],
      evidence: ["Analogs: Expensify auto-approval with a random 5% audit; Ramp policy thresholds"]
    }
  },
  {
    id: "log", title: "Activity log and undo",
    notes: {
      h: "Every action, why it happened, and an undo",
      p: [
        "Muse already keeps an activity log, but today it shows failures while other tabs still list the task as waiting. Your Move turns the log into a control: each entry says which surface it came from and why, and reversible actions can be undone.",
        "Decisions you made on the earlier screens appear here. Spot-checks show up too, so you can see autopilot is still being checked."
      ],
      tags: ["R5 Visible audit log"], qs: ["Trust in AI judgment"],
      evidence: ["Task audit: the log showed a clothing return had failed while other surfaces still listed it as waiting"]
    }
  },
  {
    id: "controls", title: "You decide the stakes",
    notes: {
      h: "Muse sets a careful default. You can move any category up or down.",
      p: [
        "Muse sets a careful default for each kind of task, and Dana can move a category up or down. A category that includes irreversible actions can't go below a Your Move card, and the irreversible bookings in it still get a full review.",
        "Delivery is a setting too: pick the daily batch time and whether time-critical items can break it. A never-list holds actions no approval or autopilot can unlock."
      ],
      tags: ["R7 Never-list"], qs: ["Who decides the stakes?"],
      evidence: ["Audit: an idea drafted an email that needed a government ID number", "Analog: Duet never-list"]
    }
  },
  {
    id: "spaces", title: "Works with Spaces",
    notes: {
      h: "Spaces organize by topic. Your Move organizes by what needs you.",
      p: [
        "Users build Spaces around a topic. Your Move is built by Muse and routes each decision by its stakes. Each card links back to the Space it came from, and each Space shows how many decisions are waiting.",
        "Today a trip dashboard lists 6 open items, but none can be acted on there. Here, the banner opens them as cards.",
        "Why not fix Goals? Goals lists what Dana is tracking, one goal at a time, and today its \"waiting on you\" lines can't be acted on. Your Move is a different job: everything that needs a decision now, across every goal and Space, ready to act on. Goals keeps the status. Your Move takes the decisions. Putting Your Move inside Goals is the lighter alternative we would test."
      ],
      tags: ["Positioning vs Spaces"], qs: ["Differentiation"],
      evidence: ["Spaces launched Nov 6, 2026", "Task audit: a trip dashboard listed 6 open items, none actionable there"]
    }
  },
  {
    id: "test", title: "How we'd test it",
    notes: {
      h: "Format and call to action are tested separately",
      p: [
        "Our small-sample plan was a within-person comparison: each person sees both formats, with the order swapped.",
        "At full scale, we propose a 2x2 A/B test, swipe stack or inbox list crossed with approve a default or choose among options, so the effect of the format is separated from the effect of the call to action. This is a planned test. We have not run it, so there are no results here."
      ],
      tags: [], qs: ["Course Q3"],
      evidence: ["Planned, not yet run", "A trap card checks whether people read before they approve"]
    }
  }
];

const TEST_PLAN = {
  cols: ["Swipe stack", "Inbox list"],
  rows: ["Approve a default", "Choose among options"],
  metrics: [
    ["North Star", "decisions resolved per weekly user, and the share of waiting tasks that reach a decision before their deadline"],
    ["Business", "completed transactions from Your Move cards"],
    ["Test metric (2x2)", "share of cards resolved within 24 hours"],
    ["Guardrails", "undo within 24 hours, 7-day regret (reversal or complaint), notification opt-out, autopilot undo rate, spot-check failures"],
    ["Trap card", "one card per deck has a wrong detail (wrong size or wrong date), to see if people check or just approve"]
  ],
  trap: { title: "Return the navy midi", note: "Dana is keeping the navy midi and returning the black slip dress." }
};

// Routing examples: scores 1 to 3 on each part.
// Frequency: 1 = routine (done often), 3 = first time.
// The tier is computed from these scores by routeTier() in app.js.
const ROUTE_TASKS = [
  { id: "towels", label: "Paper towel reorder, $18", s: { Money: 1, Reversibility: 1, Others: 1, "Time pressure": 1, Frequency: 1 } },
  { id: "refund", label: "Refund follow-up, $200", s: { Money: 1, Reversibility: 1, Others: 1, "Time pressure": 2, Frequency: 2 } },
  { id: "dinner", label: "Group dinner for 6", s: { Money: 2, Reversibility: 2, Others: 3, "Time pressure": 2, Frequency: 1 } },
  { id: "fare", label: "Fare drop, $214", s: { Money: 2, Reversibility: 2, Others: 1, "Time pressure": 3, Frequency: 1 } },
  { id: "flight", label: "Non-refundable flight, $912", s: { Money: 3, Reversibility: 3, Others: 2, "Time pressure": 2, Frequency: 3 } }
];

const TIERS = {
  low: { name: "Notification", app: "Notification", desc: "One tap. Reversible tasks go ahead after notice." },
  med: { name: "Your Move card", app: "Your Move", desc: "Batched deck with a suggested option." },
  high: { name: "Thread review", app: "Full review", desc: "Full details, Face ID, defaults to no." }
};

// Daily batch items. {batch} is replaced with the batch time set in Controls.
const LOCK_NOTIFS = [
  { id: "n1", title: "Reorder paper towels, $18", body: "Same 12-pack as last time. Arrives Thu. Goes ahead at {batch} unless you skip.", go: "Approve", stop: "Skip", tier: "low", logText: "Reordered paper towels, $18" },
  { id: "n2", title: "Follow up on your $200 bag refund", body: "No reply from the store in 9 days. Muse sends a second note at {batch} unless you skip.", go: "Send now", stop: "Skip", tier: "low", logText: "Sent a second note about the $200 bag refund" }
];

// Time-critical item: breaks the daily batch and says why.
const LOCK_URGENT = {
  title: "Fare dropped: Boston to San Francisco, $214",
  body: "Open in Your Move.",
  why: "Sent now: fare hold ends at 9 PM"
};

const DECK = [
  {
    id: "fare", due: "Held until 9 PM tonight", emo: "✈️", tint: "blue",
    hero: { replacesLead: true, kind: "route", from: "BOS", fromName: "Boston", to: "SFO", toName: "San Francisco", when: "Jan 9 · 7:05 AM · Nonstop", price: "$214", was: "$289" }, type: "approve", tier: "med", space: "Winter Trip",
    title: "Fare dropped: Boston to San Francisco",
    lead: "Jan 9, 7:05 AM nonstop, $214 (was $289).",
    facts: [["Ceiling", "$230"], ["Fare held until", "Tonight, 9 PM"], ["If you do nothing", "Not booked"]],
    go: "Book at up to $230", why: "You told Muse to buy under $240 for Jan 9 mornings. This is the lowest fare in 21 days of tracking, and refundable for 24 hours.",
    paid: false
  },
  {
    id: "job", due: "Closes Fri", emo: "💼", tint: "green",
    hero: { replacesLead: true, kind: "match", n: 6, of: 7, label: "criteria matched", chips: ["Remote", "Posted 2 days ago"] }, type: "approve", tier: "med", space: "Job Search",
    title: "Strong match: Product Manager, Northwind Health",
    lead: "Matches 6 of your 7 criteria. Remote, posted 2 days ago.",
    facts: [["Muse will", "Save the role and draft your note from Resume v3"], ["Nothing is sent", "Sending comes to you as a full review"], ["If you do nothing", "Not saved"]],
    go: "Save and draft", why: "You asked to hear about health tech PM roles that are remote and above your salary floor. The one miss: it asks for 3 years of B2B experience; you have 2.",
    paid: false
  },
  {
    id: "dinner", due: "Holds released Thu, 5 PM", emo: "🍽️", tint: "amber", type: "choose", tier: "med", space: "Friends",
    title: "Saturday dinner for 6: pick a spot",
    lead: "Two people in the group chat said they're vegetarian.",
    options: [
      { id: "a", name: "Marigold, 7:30 PM", sub: "$45 a person. Strong vegetarian menu.", suggested: true, thumb: "🌼", tone: "amber" },
      { id: "b", name: "Osteria Nove, 8:00 PM", sub: "$60 a person. $20 deposit a person, non-refundable", thumb: "🍝", tone: "red" },
      { id: "c", name: "Harbor Table, 7:00 PM", sub: "$50 a person.", paid: true, thumb: "⚓", tone: "blue" }
    ],
    share: true,
    facts: [["Holds released", "Thu, 5 PM"], ["If you do nothing", "No booking"]],
    why: "Marigold fits both vegetarians, is under your $50 limit and is 10 minutes from everyone. Harbor Table is a paid placement, so it is labeled and never suggested."
  },
  {
    id: "outfit", due: "Order by Dec 12", emo: "👗", tint: "violet", type: "choose", tier: "med", space: "Holiday Party",
    title: "Dress for the Dec 19 party: pick one",
    lead: "All in your size, all arrive by Dec 16, all free to return.",
    options: [
      { id: "a", name: "Navy midi, $128", sub: "Free returns 30 days.", suggested: true, swatch: "#23305a" },
      { id: "b", name: "Black slip dress, $96", sub: "Arrives Dec 17. Free returns", swatch: "#151517" },
      { id: "c", name: "Emerald wrap, $164", sub: "Over your $150 budget", over: true, swatch: "#0e6a4c" }
    ],
    facts: [["Order by", "Dec 12"], ["If you do nothing", "Not ordered"]],
    why: "Closest to the two dresses you saved, within budget and arrives with three days to spare."
  },
  {
    id: "rental", due: "Free to cancel until Dec 20", emo: "🚗", tint: "blue",
    hero: { kind: "pair", when: "Jan 9 to Jan 14 · SFO", rows: [["Older booking", "About $1,108", "Cancel"], ["Newer booking", "Has the car seat", "Keep"]] }, type: "approve", tier: "med", space: "Winter Trip",
    title: "You have two rental cars for the same trip",
    lead: "Cancel the older booking and keep the newer one.",
    facts: [["Older booking", "About $1,108"], ["Cancellation", "Free until Dec 20"], ["If you do nothing", "Both stay booked"]],
    go: "Cancel the older one", final: { doing: "Cancelling in 10 seconds.", done: "Cancelled. Rebooking would be at today's price." }, why: "Both cover Jan 9 to Jan 14 at SFO. The newer one is $240 cheaper and has the car seat you asked for.",
    paid: false
  }
];

// How Muse ranked the dinner options (card detail screen)
const RANKING = [["Fit to the dietary needs", 40], ["Price vs. limit", 25], ["Distance for the group", 20], ["Your past ratings", 15], ["Sponsored", 0]];

const AUTOPILOT = {
  title: "Let Muse handle household reorders?",
  lead: "You approved 6 household reorders and 2 subscription renewals in the last 60 days, all without changes.",
  track: 8,
  conditions: [
    "Only items you have ordered before, same size and seller",
    "Up to $50 an order and $120 a month",
    "Subscriptions renew only at the same price",
    "1 in 10 orders still comes to you as a spot-check",
    "Switches off by itself if a price, size or seller changes"
  ]
};

const SETTINGS = [
  { id: "reorders", name: "Household reorders", tier: "low" },
  { id: "refunds", name: "Refund follow-ups", tier: "low" },
  { id: "subs", name: "Subscription renewals", tier: "med" },
  { id: "dining", name: "Restaurant bookings", tier: "med" },
  { id: "jobs", name: "Job applications", tier: "med" },
  { id: "travel", name: "Flights and hotels", tier: "high", floor: "med", floorNote: "Non-refundable bookings always get a full review. Refundable ones can move." }
];

const NEVER = ["Move money between accounts", "Share ID numbers or health details", "Message someone new on my behalf"];

const SPACE = {
  name: "Winter Trip",
  items: [
    ["SFO flight", "Fare dropped", true],
    ["Rental car", "Duplicate booking", true],
    ["Hotel, nights 1 to 3", "Booked", false],
    ["Trip day 1 dinner", "Booked", false],
    ["Airport parking", "Booked", false],
    ["Hotel, nights 4 to 5", "Free cancellation ends Dec 18", false]
  ]
};
