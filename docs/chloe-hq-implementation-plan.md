# Chloe HQ Implementation Plan

## Source Notes Found

The current Chloe HQ direction was previously scattered across:

- `README.md`
- `README.en.md`
- workspace memory notes from 2026-04-06

Those notes already established the core product direction:

1. **Chloe HQ** is a branded layer on top of OpenClaw Office.
2. The product should feel like a **private Mission Control** for a single owner first.
3. The **virtual office stays alive** as the emotional centerpiece, not just a static dashboard.
4. The UI should be ready to grow into a **multi-agent workspace** later.
5. Remote deployment should be **Tailscale-first** and private by default.

## Product Goal

Make Chloe HQ feel like a premium, cozy, operator-grade Mission Control where:

- the office view is beautiful and useful,
- navigation is clear,
- important signals are obvious,
- the admin console feels visually related to the office view,
- and the whole app feels intentionally designed instead of partially re-skinned.

## Current UX Diagnosis

### What is already working

- The office metaphor is strong and memorable.
- The floor plan already gives Chloe HQ a distinct identity.
- Core OpenClaw management surfaces exist and are functional.
- The app already supports live session and agent visualization.

### Main issues

1. **Primary action clarity is weak**
   - Users can see activity, but the interface does not strongly guide what to do next.

2. **Brand consistency is incomplete**
   - The office view feels more branded than the rest of the console.

3. **Hierarchy needs improvement**
   - Important signals and contextual actions compete with each other.

4. **Sidebar feels utilitarian**
   - Useful, but visually flatter than the rest of Chloe HQ.

5. **Mission Control concept needs stronger execution**
   - More “command deck”, less “generic admin panel”.

## Aesthetic Direction

**Cozy executive mission control**

Design traits:

- warm glassmorphism
- lavender, cream, soft gold, slate depth
- premium but calm
- clear operator hierarchy
- elegant motion, not noisy motion
- office scene remains expressive, but support UI becomes more intentional

## Workstream

### Phase 1, UX foundation

- strengthen top-level navigation styling
- align console shell with Chloe HQ visual language
- improve sidebar hierarchy and readability
- make office landing screen communicate purpose immediately

### Phase 2, Virtual Office upgrade

- add a real Mission Control hero layer to the office scene
- surface room focus and quick actions clearly
- improve zone switching affordances
- reduce “pretty but passive” feeling

### Phase 3, Mission Console parity

- make dashboard, agents, channels, cron, and settings feel like one family
- improve overview cards and panel rhythm
- preserve functional parity while increasing polish

### Phase 4, QA and resilience

- verify build, typecheck, and tests
- sanity-check desktop layout and responsive behavior
- confirm no regression in navigation or live office rendering

## Immediate Implementation Targets

1. `src/components/office-2d/FloorPlan.tsx`
2. `src/components/layout/TopBar.tsx`
3. `src/components/layout/Sidebar.tsx`
4. `src/components/layout/ConsoleLayout.tsx`
5. `src/styles/globals.css`

## Success Criteria

Chloe HQ should feel:

- clearly branded,
- easier to operate,
- visually cohesive,
- more premium,
- and more obviously useful at first glance.
