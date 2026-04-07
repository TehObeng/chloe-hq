# Chloe HQ

> [中文文档](./README.md)

> Cozy mission control for a private OpenClaw setup, with Chloe HQ branding and an office scene that still feels alive.

**Chloe HQ** is a branded frontend pass on top of the OpenClaw Office codebase. It keeps the virtual office as the emotional centerpiece, while pushing the product language toward **Mission Control** for a private owner-operated deployment today and future multi-agent teamwork later.

## What changed in this pass

- Rebranded primary UI copy from OpenClaw Office to **Chloe HQ** and **Mission Control**
- Added a Chloe palette: soft lavender, cream, warm gold, cozy premium neutrals
- Renamed floor-plan zones to fit Chloe HQ spaces:
  - **Mission Control**
  - **Strategy Room**
  - **Automation Pods**
  - **Chloe Lounge**
- Softened the avatar palette so agents read as cuter and warmer
- Updated deployment docs for a **private Tailscale-first** setup beside the standard OpenClaw dashboard

## Product framing

- **Chloe** = CEO / Boss
- **You** = Owner
- **Agents** = small cute operators supporting sessions, automations, messaging, and logs
- **Priority** = Mission Control first, office scene always visible as the system heartbeat

## Core surfaces

### Mission Control

Use the dashboard to monitor:

- sessions
- automations
- WhatsApp / Telegram / Gmail activity
- skills and channel health
- logs and provider usage
- quick actions into settings, channels, skills, and cron

### Office scene

The office remains the emotional center of the product:

- animated agents in named HQ zones
- visible collaboration paths
- meeting-room gathering behavior
- cozy reception/lounge styling for idle and support agents

## Quick start

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Then open `http://localhost:5180`.

## Environment

See `.env.example` for local defaults.

For private remote access, start with these docs:

- [`GATEWAY-SETUP.md`](./GATEWAY-SETUP.md)
- [`docs/tailscale-vps-deployment.md`](./docs/tailscale-vps-deployment.md)

## Tailscale-first recommendation

For a private single-owner deployment, prefer:

1. OpenClaw Gateway bound for local/private use
2. Chloe HQ served on the VPS
3. Access from laptop and phone through **Tailscale**, not a public reverse proxy
4. Keep the stock OpenClaw dashboard available separately for admin tasks

Example dev env:

```bash
VITE_GATEWAY_URL=ws://100.64.0.10:18789
VITE_GATEWAY_TOKEN=<gateway-token>
```

## Build

```bash
pnpm build
```

## Notes

This repo still tracks the upstream OpenClaw Office architecture, but this pass is tuned for a more personal, branded, deployable Chloe HQ experience.
