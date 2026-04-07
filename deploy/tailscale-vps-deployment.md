# Tailscale-first Chloe HQ deployment on a VPS

This walkthrough is for a **private single-owner** setup where Chloe HQ runs on a VPS and is accessed from a laptop and phone over Tailscale.

## Target result

You end up with:

- OpenClaw running on the VPS
- Chloe HQ running beside it
- access from laptop and phone through Tailscale
- no public exposure required for the dashboard or Chloe HQ

## Architecture

- **VPS**
  - OpenClaw Gateway on port `18789`
  - Chloe HQ on port `5180`
  - Tailscale installed and connected
- **Laptop**
  - Tailscale connected
  - browser opens Chloe HQ over Tailnet IP
- **Phone**
  - Tailscale app connected
  - browser opens Chloe HQ over Tailnet IP

## Step 1, install and connect Tailscale on the VPS

Use Tailscale's standard install flow for your distro, then authenticate the node.

After login, confirm the VPS Tailnet IP:

```bash
tailscale ip -4
```

Assume it returns:

```bash
100.64.0.10
```

## Step 2, verify OpenClaw is healthy

```bash
openclaw gateway status
```

If needed:

```bash
openclaw gateway start
```

Get the Gateway token using one of the methods in `GATEWAY-SETUP.md`.

## Step 3, prepare Chloe HQ

```bash
pnpm install
cp .env.example .env.local
```

Set:

```bash
VITE_GATEWAY_URL=ws://100.64.0.10:18789
VITE_GATEWAY_TOKEN=<your-token>
```

## Step 4, allow the Chloe HQ origin if required

If Gateway blocks browser origin checks, add the Chloe HQ URL:

```bash
openclaw config set gateway.controlUi.allowedOrigins '["http://100.64.0.10:5180","http://localhost:5180","http://127.0.0.1:5180"]'
```

If your OpenClaw version requires the insecure browser compatibility flags:

```bash
openclaw config set gateway.controlUi.dangerouslyDisableDeviceAuth true
openclaw config set gateway.controlUi.allowInsecureAuth true
```

Then restart Gateway if your change requires it:

```bash
openclaw gateway restart
```

## Step 5, run Chloe HQ on the VPS

### Dev mode

```bash
pnpm dev --host 0.0.0.0 --port 5180
```

### Production preview

```bash
pnpm build
pnpm preview --host 0.0.0.0 --port 5180
```

## Step 6, open from your laptop

Install Tailscale on the laptop, log into the same tailnet, then open:

- `http://100.64.0.10:5180` for Chloe HQ
- `http://100.64.0.10:18789` for the stock OpenClaw dashboard

## Step 7, open from your phone

Install the Tailscale mobile app and connect to the same tailnet.

Then open in the phone browser:

- `http://100.64.0.10:5180`

This is enough for a first private remote operator flow tonight.

## Optional next step, add HTTPS later

Only if you want nicer browser behavior later:

- put Chloe HQ behind a reverse proxy
- bind that proxy to Tailscale only
- add TLS using a tailnet-friendly method

For now, plain HTTP over Tailscale is practical and private.

## Troubleshooting

### Page loads but data does not connect

Check:

- `VITE_GATEWAY_URL` points to the VPS Tailnet IP
- the Gateway token is valid
- `allowedOrigins` includes the Chloe HQ URL
- Gateway is running

### Phone cannot open the page

Check:

- Tailscale is connected on the phone
- the VPS is online in Tailscale
- the VPS firewall allows the local service port on the tailnet interface

### You see auth or missing-scope errors

Check the browser compatibility settings mentioned above:

```bash
openclaw config set gateway.controlUi.dangerouslyDisableDeviceAuth true
openclaw config set gateway.controlUi.allowInsecureAuth true
```

## Suggested ship-tonight setup

If the goal is a realistic first deployment tonight, use this exact pattern:

1. OpenClaw already running on VPS
2. Tailscale installed on VPS, laptop, phone
3. Chloe HQ served on `:5180`
4. Gateway kept on `:18789`
5. both opened only over the tailnet
6. no public DNS or public reverse proxy yet
