# Chloe HQ Gateway Setup

This guide covers the practical setup for running **Chloe HQ** against an existing OpenClaw install.

## Goal

Run Chloe HQ as a private companion UI **beside** the standard OpenClaw dashboard.

Recommended layout:

- **OpenClaw dashboard** for raw admin/config tasks
- **Chloe HQ** for day-to-day mission control and office visualization
- **Tailscale** for private laptop + phone access

## 1. Get the Gateway token

Recent OpenClaw versions may redact `openclaw config get gateway.auth.token`, so use one of these methods.

### Method A, from dashboard output

```bash
openclaw dashboard --no-open
```

Copy the value after `#token=`.

### Method B, from config JSON

```bash
python3 - <<'PY'
import json, pathlib
p = pathlib.Path.home() / '.openclaw' / 'openclaw.json'
print(json.loads(p.read_text())['gateway']['auth']['token'])
PY
```

## 2. Confirm Gateway is reachable on the private network

Check status first:

```bash
openclaw gateway status
```

If needed:

```bash
openclaw gateway start
```

For private remote access, point Chloe HQ at the VPS Tailscale IP, for example:

```bash
ws://100.64.0.10:18789
```

## 3. Create local env for Chloe HQ

```bash
cp .env.example .env.local
```

Example `.env.local`:

```bash
VITE_GATEWAY_URL=ws://100.64.0.10:18789
VITE_GATEWAY_TOKEN=<your-token>
```

## 4. Keep Chloe HQ beside the stock dashboard

Suggested URLs on the VPS:

- OpenClaw dashboard: `http://100.64.0.10:18789`
- Chloe HQ dev/prod UI: `http://100.64.0.10:5180`

That keeps the original admin surface available while Chloe HQ becomes the branded operator view.

## 5. Device auth and scope notes

Depending on the OpenClaw version, browser clients may need compatible control UI settings.

Common commands:

```bash
openclaw config set gateway.controlUi.dangerouslyDisableDeviceAuth true
openclaw config set gateway.controlUi.allowInsecureAuth true
```

If you change Gateway config, restart only when appropriate for your environment:

```bash
openclaw gateway restart
```

## 6. Allowed origins

If Chloe HQ is served from a different port or host, add it:

```bash
openclaw config set gateway.controlUi.allowedOrigins '["http://localhost:5180","http://127.0.0.1:5180","http://100.64.0.10:5180"]'
```

## 7. Run Chloe HQ

### Development

```bash
pnpm install
pnpm dev --host 0.0.0.0 --port 5180
```

### Production build preview

```bash
pnpm build
pnpm preview --host 0.0.0.0 --port 5180
```

## 8. Recommended private deployment pattern

Best fit for tonight:

- do **not** expose Chloe HQ publicly yet
- do **not** put Gateway directly on the public internet
- use Tailscale on the VPS, laptop, and phone
- open Chloe HQ through the Tailscale address only

For the full walkthrough, read:

- [`docs/tailscale-vps-deployment.md`](./docs/tailscale-vps-deployment.md)
