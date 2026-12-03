# HSTN-XX

HSTN-XX                       "-"                                  HSTN-XX

## Meta Wearables Device Access Toolkit (iOS)

HSTN-XX can integrate Meta's Wearables Device Access Toolkit (DAT) as a Swift Package dependency. The upstream SDK is maintained by Meta; this repository references it rather than copying or vendoring its source.

- **SDK:** [meta/meta-wearables-dat-ios](https://github.com/meta/meta-wearables-dat-ios)
- **Swift Package URL:** `https://github.com/meta/meta-wearables-dat-ios`
- **Developer documentation:** [Wearables Developer Center](https://wearables.developer.meta.com/docs/develop/)
- **API reference index:** [llms.txt](https://wearables.developer.meta.com/llms.txt)
- **Documentation MCP:** `https://mcp.developer.meta.com/wearables` (public; no authentication required)

### Add the SDK to an iOS app

1. In Xcode, choose **File > Add Package Dependencies...**.
2. Enter `https://github.com/meta/meta-wearables-dat-ios` and select a released version appropriate for the app.
3. Add the required products to the app target:
   - `MWDATCore` for registration, permissions, device discovery, and sessions.
   - `MWDATCamera` for camera streams, frames, and photo capture.
   - `MWDATDisplay` if the app renders content on supported glasses.
4. Configure the app's bundle identifier, signing team, permissions, and Meta release-channel settings according to the current developer documentation.
5. Configure the SDK at app launch with `try Wearables.configure()`, then use `Wearables.shared` for registration and device operations.

Use `async/await` for registration and permission flows; session creation, session start, camera attachment, and stream start are synchronous. Keep `.listen {}` listener tokens alive for as long as their subscriptions are needed. Do not do frame processing on the main thread. Use `MWDATMockDevice` for simulated-device development and tests when appropriate.

### Build and deploy

The current HSTN-XX repository contains no Xcode project, Swift package manifest, or iOS app target, so there is not yet an application here to build or deploy. DAT is an iOS SDK dependency, not a standalone server or deployable application. Once an iOS app target is added, resolve the package in Xcode and build/run that app on a compatible iOS simulator or physical device. Physical-device use and release-channel distribution require the app's own valid signing and Meta developer configuration.

For upstream sample-app setup and current platform requirements, see the [Meta SDK repository README](https://github.com/meta/meta-wearables-dat-ios#including-the-sdk-in-your-project) and its [CameraAccess sample](https://github.com/meta/meta-wearables-dat-ios/tree/main/samples/CameraAccess).
