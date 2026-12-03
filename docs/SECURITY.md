# Security

## Required production controls

- Generate independent 256-bit random values for `ROOM_SECRET` and `DEVICE_TOKEN_SECRET`.
- Put TLS behind a reverse proxy or managed platform.
- Configure explicit CORS origins.
- Rotate secrets and room codes.
- Enforce room expiry and revoke devices.
- Add persistent device registration and cryptographic signature verification before enabling public deployment.
- Validate payload schemas by event type and size.
- Store media in encrypted object storage with signed short-lived URLs.
- Add audit logs and consent records for camera/microphone use.

## Current development limitations

The included prototype uses room HMAC tokens and browser session identities. It does not verify Ed25519 signatures. It is suitable for local/LAN development, not an internet-facing production deployment.

## Recommended user controls

- Explicit opt-in for microphone and camera.
- Visible live indicator while audio/video is active.
- Room-leave and all-devices-disconnect controls.
- Data retention and deletion controls.
