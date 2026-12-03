# Meta glasses integration

This project intentionally does not pretend that a browser or unofficial Bluetooth connection has access to a Meta wearable SDK. Official capabilities depend on the wearable model, region, app entitlements, and Meta developer terms.

## Supported integration model

1. Pair a supported phone app through Meta's official SDK/access flow.
2. Register the phone app as a `glasses` device in HSTN-XX.
3. The phone forwards approved audio/text/events to HSTN-XX using the device SDK or HTTP/WebSocket API.
4. The glasses display, camera, microphone, and speakers remain governed by Meta OS and official app permissions.

## Immediate paths

- `glasses` plus browser speech: use Chrome/Edge Speech Recognition in the companion.
- Phone bridge: run the supplied SDK on the authorized companion app/server process.
- Camera: receive snapshots only through an official camera API or a device you own and explicitly authorize.
- Mock adapter: set `GLASSES_ADAPTER=mock` for development and simulator testing.

## Do not

- Reverse-engineer proprietary protocols.
- Capture or stream audio/video without explicit consent.
- Store credentials in browser JavaScript or the repository.
- Bypass pairing or device authorization.

## Add a vendor adapter

Implement a separate module with:
- `connect()`
- `onEvent(command)`
- `sendSnapshot()`
- `sendTranscript()`
- `disconnect()`

Keep vendor calls outside core room synchronization code.
