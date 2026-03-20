# Implementation Plan: Japan → Taiwan Cross-Border Payment Demo

Based on design doc (APPROVED) + engineering review decisions.

## Architecture (Final)

```
┌─────────────────────────────────────────────────────────────┐
│                  Next.js App (App Router)                     │
│                  Single page: app/page.tsx                    │
│                  State: "form" | "settling" | "complete"      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  State: "form"                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  <PaymentForm onSubmit={startSettlement} />          │    │
│  │  ┌──────────────────┐  ┌──────────────────┐         │    │
│  │  │ Sender (Japan)   │  │ Recipient (TW)   │         │    │
│  │  │ Company name     │  │ Company name     │         │    │
│  │  │ Bank account     │  │ Bank account     │         │    │
│  │  │ Amount (JPY)     │  │ Amount (TWD)     │         │    │
│  │  └──────────────────┘  └──────────────────┘         │    │
│  │  <ComplianceBadges />  [KYC ✓] [AML ✓] [OFAC ✓]   │    │
│  │  [ Send Payment → ]                                  │    │
│  └─────────────────────────────────────────────────────┘    │
│  (Globe.gl preloading in background via hidden mount)        │
│                                                              │
│  State: "settling" | "complete"                              │
│  ┌──────────────────────────────┬──────────────────────┐    │
│  │  <GlobeView />               │  <MetricsPanel />    │    │
│  │  (dynamic import, ssr:false) │                      │    │
│  │                              │  Amount: ¥1,000,000  │    │
│  │  Tokyo ═══dash═══→ Taipei    │  Rate: 0.22 (live)   │    │
│  │  Tokyo ···ghost···→ Taipei   │  Fee: ¥50 vs ¥5,000  │    │
│  │                              │  Time: 28s vs 3 days  │    │
│  │                              │  Status: SETTLED ✓    │    │
│  └──────────────────────────────┴──────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Key Engineering Decisions

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| 1 | Routing | Single page + state machine | No URL changes, no state loss, cleaner transitions |
| 2 | Globe SSR | `next/dynamic` with `ssr: false` | Globe.gl/Three.js crash on server render |
| 3 | Arc style | Globe.gl built-in dash animation | 10 lines of config vs 200 lines custom Three.js |
| 4 | Timing logic | `useSettlement` custom hook | Single source of truth for animation phases |
| 5 | Mock data | Centralized `lib/mock-data.ts` | Easy to tweak during demo, DRY |
| 6 | Tests | Hook + state transition tests | Catches "demo crashes" bugs, skip visual tests |
| 7 | Performance | Preload Globe.gl during form fill | Heavy bundle loads while user fills form |
| 8 | Safety | Max-timeout fallback (15s) | Prevents frozen animation if tab backgrounded |
| 9 | Exchange rate | Real API (ExchangeRate-API) | Live rate makes demo more credible |

## File Structure

```
global_payment/
├── app/
│   ├── layout.tsx              # Root layout, fonts (Inter + JetBrains Mono), dark theme
│   ├── page.tsx                # Main page: state machine (form → settling → complete)
│   └── globals.css             # Tailwind base + custom globe styles
├── components/
│   ├── PaymentForm.tsx         # Two-column sender (JP) / recipient (TW) form
│   ├── GlobeView.tsx           # Globe.gl wrapper (dynamic import, ssr:false)
│   ├── MetricsPanel.tsx        # Real-time settlement counters + SWIFT comparison
│   └── ComplianceBadges.tsx    # KYC/AML/OFAC status badges
├── hooks/
│   └── useSettlement.ts        # Animation state machine: zoom → arc → landing → settled
├── lib/
│   ├── mock-data.ts            # Coordinates, sample companies, fees, fake tx hashes
│   ├── exchange-rate.ts        # Real JPY/TWD rate fetcher (with static fallback)
│   └── animation-config.ts     # Arc timing, colors, globe style constants
├── __tests__/
│   ├── useSettlement.test.ts   # Hook phase progression + timeout fallback
│   └── state-transitions.test.ts # Form → settling → complete transitions
├── PLAN.md
├── TODOS.md
├── package.json
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

## Implementation Order

### Step 1: Scaffold (CC: ~5min)
- `bunx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false`
- Add shadcn/ui: `bunx shadcn@latest init`
- Install: `bun add globe.gl three framer-motion`
- Install dev: `bun add -D @types/three`
- Add fonts (Inter + JetBrains Mono) in layout.tsx

### Step 2: Mock Data + Exchange Rate (CC: ~5min)
- Create `lib/mock-data.ts` with:
  - Tokyo coordinates (35.6762, 139.6503)
  - Taipei coordinates (25.0330, 121.5654)
  - Sample sender company (JP)
  - Sample recipient company (TW)
  - Fee constants (¥50 stablecoin, ¥5,000 SWIFT)
  - Fake tx hash generator
- Create `lib/exchange-rate.ts`:
  - Fetch real JPY/TWD rate from free API
  - Static fallback (0.22) if API fails
  - Cache rate for session duration

### Step 3: Payment Form (CC: ~10min)
- Create `components/PaymentForm.tsx`
  - Two-column layout: Sender (JP) | Recipient (TW)
  - Fields: company name, bank account, amount (JPY)
  - Live TWD conversion using exchange rate
  - shadcn/ui Input, Button, Card components
- Create `components/ComplianceBadges.tsx`
  - Static badges: KYC ✓, AML ✓, OFAC ✓
  - Green check styling

### Step 4: useSettlement Hook (CC: ~10min)
- Create `hooks/useSettlement.ts`
  - State machine: `idle → zoom → arc → landing → settled`
  - `start()` function triggered by form submit
  - `phase`, `elapsed`, `arcProgress` (0→1) exports
  - Timing: zoom (1s) → arc (5s) → landing (1.5s) → settled
  - **Max-timeout safety**: setTimeout(15s) force-completes
  - `reset()` function for new payment

### Step 5: Globe Component (CC: ~15min)
- Create `components/GlobeView.tsx`
  - Dynamic import with `ssr: false`
  - Dark globe theme (dark background, subtle borders)
  - Tokyo + Taipei markers (pulsing dots)
  - Arc data driven by `useSettlement` hook:
    - Stablecoin arc: cyan, `arcDashAnimateTime` synced to hook
    - SWIFT ghost arc: faint red, much slower `arcDashAnimateTime`
  - Camera: auto-pan to show Japan+Taiwan on mount
  - Landing pulse: Taipei marker scales up on `phase === "landing"`
- **Preload strategy**: Hidden mount during "form" state (opacity: 0, position: absolute)

### Step 6: Metrics Panel (CC: ~10min)
- Create `components/MetricsPanel.tsx`
  - Reads from `useSettlement` hook
  - Animated counters (settlement time counting up)
  - Final display:
    - Amount: ¥{amount} → NT${converted}
    - Rate: {live rate}
    - Fee: ¥50 (stablecoin) vs ¥5,000 (SWIFT)
    - Time: {elapsed}s (stablecoin) vs ~3 days (SWIFT)
    - Tx hash: {fake hash, truncated}
  - "SETTLED ✓" badge on completion
  - JetBrains Mono font for numbers

### Step 7: Main Page Assembly (CC: ~10min)
- Wire up `app/page.tsx`:
  - State: `"form" | "settling" | "complete"`
  - Form state → `<PaymentForm />`
  - Settling/complete → `<GlobeView />` + `<MetricsPanel />`
  - Framer Motion `AnimatePresence` for transition
  - "New Payment" button in complete state → reset
- Dark mode styling in layout.tsx

### Step 8: Tests (CC: ~10min)
- `useSettlement.test.ts`:
  - Phases progress correctly: idle → zoom → arc → landing → settled
  - Timeout fallback fires at 15s
  - Reset returns to idle
- `state-transitions.test.ts`:
  - Form submit triggers settling
  - Settlement complete shows metrics

### Step 9: Polish (CC: ~10min)
- Loading state for Globe.gl ("Initializing settlement network...")
- Framer Motion fade/scale transition between form and globe
- Responsive tweaks for projector/large screen
- Final visual pass: colors, spacing, typography

## Animation Timeline

```
Time (s)  0    1    2    3    4    5    6    7    8    9
          │    │    │    │    │    │    │    │    │    │
Camera    ├────┤
          zoom to
          Asia

Stablecoin     ├──────────────────────────┤
Arc            dash animation (5s)        landing
                                          pulse

SWIFT          ├──────────────────────────────────────→
Ghost          crawling... still going... (never arrives
               during the demo — that's the point)

Metrics        ├──counter animates────────┤ SETTLED ✓
Panel          fee, rate, time            final values

Safety    ├─────────────────────────────────────┤
Timeout   15s max — force-complete if stuck     │
```

## Dependencies

```json
{
  "dependencies": {
    "next": "latest",
    "react": "latest",
    "react-dom": "latest",
    "globe.gl": "^2.x",
    "three": "^0.x",
    "framer-motion": "^11.x"
  },
  "devDependencies": {
    "@types/three": "latest",
    "typescript": "latest",
    "tailwindcss": "latest",
    "@testing-library/react": "latest",
    "vitest": "latest"
  }
}
```

Note: shadcn/ui components are copied into the project (not a dependency).
Use `bun` for all package management per project conventions.
