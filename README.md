# HSTN-XX

HSTN-XX is a cross-device orchestration platform for Meta smart glasses and other connected devices. It provides authenticated work sessions, real-time event synchronization, voice command routing, and optional vendor-specific glasses adapters.

## Repository structure

- `apps/server` — Fastify HTTP/WebSocket relay and REST API
- `apps/web` — browser device/command dashboard
- `packages/protocol` — shared validation and protocol types
- `packages/device-sdk` — Node.js client SDK for phones, computers, glasses, and custom devices
- `deploy` — Docker Compose and environment examples
- `docs` — architecture and setup guides

## Quick start

Requirements: Node.js 22+, npm 10+, Docker (optional).

```bash
cp deploy/.env.example apps/server/.env
npm install
npm run build
npm run dev
```

Open http://localhost:3000. The web companion is available at http://localhost:3000/app.

## Working with devices

1. Start the relay server.
2. Open the web companion on every device and enter the room code.
3. Pair a device with a secure API token or browser-generated session.
4. Send commands, snapshots, text, and state updates; all members receive ordered events.
5. Use an official Meta wearable integration adapter when credentials and SDK access are available.

## Security

- Ed25519 device identities
- HMAC challenge/response pairing
- Short-lived room sessions
- Per-device and per-room authorization
- Origin and rate-limit controls
- Never commit secrets or credentials

See `docs/ARCHITECTURE.md`, `docs/GLASSES.md`, and `docs/SECURITY.md`.
