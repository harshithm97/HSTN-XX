HSTN-XX: connected-device system

HSTN-XX is a relay-first platform. Every device is a peer in a room. Events use monotonic per-device sequences and are persisted in SQLite for replay. WebSocket delivery fan-outs to all active room peers; newly connected devices receive the latest room history.

Components:
- Server: room lifecycle, access tokens, event journal, WebSocket relay
- Web companion: create/join, live events, JSON commands, browser speech transcription
- Device SDK: scripted device integration
- Protocol: documented envelope and identity types

Event flow:
1. Create room or join with a 8-character code.
2. Server authenticates a room/device token.
3. Device submits an Envelope.
4. Server validates identity and room, records event, and fans out to peers.
5. Peers update local state and optionally acknowledge or issue follow-up events.

Conflict handling:
- Devices maintain Lamport-style ordering by room and sequence.
- State events should be patch/delta documents rather than destructive replaces.
- Commands should include idempotency keys.
- Every action effect must be authorized against device policy.
