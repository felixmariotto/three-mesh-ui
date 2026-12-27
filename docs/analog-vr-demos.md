# Analog VR Demos (Cardboard / Mobile Stereo)

`three-vr-ui` includes a modular, reusable utility rig under `examples/utils/analog-vr/` for building **analog VR experiences** (Google Cardboard and mobile stereoscopic viewers without WebXR), along with a complete reference demo in [`examples/analog_vr_showcase.ts`](../examples/analog_vr_showcase.ts).

---

## Architecture

The analog VR rig separates rendering, sensors, mobile session UX, and live optical calibration into focused modules while relying natively on `three-vr-ui`'s `InteractionManager`, `GazePointer`, and `GazeReticle`.

```text
examples/
  analog_vr_showcase.ts                 # Reference demo built on createAnalogVRScene()
  utils/
    analog-vr/
      index.ts                          # Public barrel exports
      types.ts                          # Defaults, clamping helpers, and TypeScript interfaces
      stereo-barrel-renderer.ts         # Mono/stereo pipeline + GLSL barrel distortion shader
      head-tracker.ts                   # DeviceOrientationEvent + yaw recentering + OrbitControls fallback
      mobile-vr-session.ts              # Enter/Exit VR button, center divider, Fullscreen, Wake Lock, keys
      calibration-panel.ts              # Reusable 3D three-vr-ui optical calibration panel
      createAnalogVRScene.ts            # Main facade wiring scene, dot grid, gaze, and render loop
```

### Module Responsibilities

| Module | Responsibility |
| --- | --- |
| `types.ts` | Default calibration constants (`ANALOG_VR_DEFAULTS`), clamping helpers (`clampK1`, `clampIpdOffset`, `clampEyeSep`), and shared interfaces. |
| `StereoBarrelRenderer` | Switches between direct full-screen mono rendering and dual-eye side-by-side stereo rendering using an MSAA `WebGLRenderTarget` (`samples = 2`) plus a post-processing GLSL barrel distortion shader (`uK1`, `uOffsetX`, `#include <tonemapping_fragment>`, `#include <colorspace_fragment>`). |
| `HeadTracker` | Mounts the `PerspectiveCamera` under `cameraRig: THREE.Group` at eye height. Reads `DeviceOrientationEvent` (including iOS `requestPermission()`), compensates `screen.orientation.angle`, auto-recenters yaw on `cameraRig.rotation.y`, and falls back seamlessly to `OrbitControls` on desktop. |
| `MobileVRSession` | Provides the minimal 2D `Enter VR` / `Exit VR` button, a 1 px vertical center divider line in stereo mode, safe Fullscreen, landscape orientation lock, Screen Wake Lock (auto-renewed on `visibilitychange`), and desktop keyboard shortcuts. |
| `createCalibrationPanel()` | Reusable 3D `three-vr-ui` panel for adjusting `k1`, `ipdOffset`, recentering the view, and toggling `Mode: Stereo / Mono` live inside the headset. |
| `createAnalogVRScene()` | High-level facade that builds the dark solid-color scene with exponential fog and a 3D floor dot-grid (no background images), wires `InteractionManager` + `GazePointer` + `GazeReticle`, and runs the animation loop. |

---

## Building a New Analog VR Demo

Any new demo only needs to call `createAnalogVRScene()`, add its 3D content and `three-vr-ui` panels, register interactive blocks on `vr.interaction`, and call `vr.start()`.

```typescript
import * as THREE from 'three'
import { Block, Text } from 'three-vr-ui'
import { createAnalogVRScene } from './utils/analog-vr/index.ts'
import { ROBOTO_FONT } from './utils/fonts.ts'

window.addEventListener('load', () => {
  const vr = createAnalogVRScene({
    initialStereo: false,
    showCalibrationPanel: true,
    dwellTime: 1.2,
  })

  const panel = new Block({
    width: 1.2,
    height: 0.5,
    padding: 0.05,
    borderRadius: 0.05,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.88,
    fontFamily: ROBOTO_FONT.fontFamily,
    fontTexture: ROBOTO_FONT.fontTexture,
  })

  panel.add(
    new Text({
      content: 'Hello Analog VR',
      fontSize: 0.06,
      fontColor: new THREE.Color(0x44ddc1),
    }),
  )

  panel.position.set(0, 1.55, -2.0)
  vr.scene.add(panel)

  vr.start()
})
```

To expose the new demo in the Vite examples portal, register its `[id, title]` entry in [`config/examples-pages.ts`](../config/examples-pages.ts).

---

## Configuration Reference (`AnalogVRSceneOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `backgroundColor` | `THREE.ColorRepresentation` | `0x0c111b` | Solid background color (also used for exponential horizon fog). |
| `fogDensity` | `number` | `0.045` | Density of `THREE.FogExp2` blending the floor dot-grid into the horizon. |
| `fov` | `number` | `75` | Camera vertical field of view in degrees. |
| `eyeHeight` | `number` | `1.6` | Vertical height (meters) of `cameraRig`. |
| `initialStereo` | `boolean` | `false` | Starts in split-screen stereo mode when `true`. |
| `initialK1` | `number` | `0.15` | Radial barrel distortion factor (clamped to `[0, 0.4]`, step `0.02`). |
| `initialIpdOffset` | `number` | `-0.06` | Horizontal UV collimation shift per eye (clamped to `[-0.12, 0.04]`, step `0.005`). |
| `initialEyeSep` | `number` | `0.064` | Interpupillary 3D camera separation in meters (clamped to `[0.04, 0.085]`). |
| `dwellTime` | `number` | `1.2` | Gaze dwell trigger duration in **seconds** (`0` disables dwell while keeping tap/click active). |
| `reticleRadius` | `number` | `0.016` | Radius of the `GazeReticle` dot in meters (hover color `#ff0000`, hover scale `1.45`). |
| `showCalibrationPanel` | `boolean` | `true` | Attaches the reusable 3D `CalibrationPanel` to the scene. |
| `calibrationPosition` | `[number, number, number]` | `[0, 0.78, -1.85]` | World position of the calibration panel. |
| `calibrationRotationX` | `number` | `-0.35` | Tilt angle (radians) of the calibration panel. |
| `onStateChange` | `() => void` | `undefined` | Invoked whenever stereo mode, `k1`, `ipdOffset`, or gyroscope status changes. |

---

## Reference Demo: `analog_vr_showcase`

Open `analog_vr_showcase.html` (or select **analog VR showcase** in the portal sidebar) to explore the reference implementation:

- **Floor reference:** Dark scene with soft exponential fog and a fine 3D dot-grid (`THREE.Points`, `size: 0.02`) without background images.
- **Animated 3D centerpiece:** Floating mesh above the center panel switchable between `Torus`, `Icosa` (wireframe), and `Cube`, with `Teal`, `Blue`, and `Amber` accents and a `Rotation: ON / OFF` toggle.
- **Center control panel:** Live telemetry (`Mode`, `Gyro`, `FPS`), geometry and color selectors, rotation toggle, and `Calibration: ON / OFF` visibility toggle.
- **Left quick-guide panel:** Usage instructions, **`Dwell: ON / OFF`** toggle (calls `vr.gaze.setDwellTime(0)` when off), **`Delay: 1.2s / 0.7s`** speed toggle, and **`Recenter view`**.
- **Lower calibration panel:** Live optical controls for `k1`, `IPD`, `Recenter`, and `Mode: Stereo / Mono`.

---

## Controls & Mobile Testing

### Desktop Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `V` | Toggle Stereo / Mono mode |
| `R` | Recenter camera view |
| `[` / `]` | Decrease / increase barrel distortion (`k1 ± 0.02`) |
| `-` / `=` | Decrease / increase IPD collimation (`ipdOffset ± 0.005`) |

### Testing on a Phone with Analog VR Goggles

Mobile browsers (Chrome on Android and Safari on iOS) require a **Secure Context** (`https://` or `localhost`) to deliver `DeviceOrientationEvent` gyroscope updates and `WakeLock`.

1. **Over Wi-Fi (Android & iOS):**
   `vite.config.ts` enables `@vitejs/plugin-basic-ssl` and `server.host = true` during `pnpm dev`. Start the server and open the printed `https://<your-lan-ip>:5173/analog_vr_showcase.html` URL on your phone, accept the self-signed certificate prompt once, and tap **Enter VR**.
   > If your Linux firewall blocks incoming LAN connections on port `5173`, allow it with `sudo iptables -I INPUT 1 -p tcp --dport 5173 -j ACCEPT` (or `sudo ufw allow 5173/tcp`).
2. **Over USB (Android):**
   Forward port `5173` via ADB so the phone accesses `localhost` directly without SSL prompts:

   ```bash
   adb reverse tcp:5173 tcp:5173
   ```

   Then open `http://localhost:5173/analog_vr_showcase.html` in Chrome on Android and tap **Enter VR**.

### Connection Troubleshooting

- **Phone cannot reach `https://<lan-ip>:5173` (timeout):**
  - **Linux firewall (`iptables` / `ufw`):** check `sudo iptables -L INPUT -n -v` (or `sudo ufw status`). If a catch-all `DROP` rule exists at the end of `INPUT`, insert the allow rule before it (`sudo iptables -I INPUT 1 -p tcp --dport 5173 -j ACCEPT`).
  - **Dual network interfaces (Ethernet + Wi-Fi on the same subnet):** having both active can cause asymmetric routing; try the other printed LAN IP or temporarily disconnect one interface.
  - **Router AP / Client Isolation:** Guest Wi-Fi networks or isolated SSIDs block LAN-to-LAN traffic. Use the main SSID or fall back to `adb reverse` on Android.
- **Page loads on the phone, but moving the head does nothing (touch only):**
  - Confirm the URL uses **`https://`** (or **`http://localhost`** via `adb reverse`). Plain `http://<lan-ip>` blocks `DeviceOrientationEvent` in mobile browsers.
  - Tap **Enter VR** to trigger the iOS `DeviceOrientationEvent.requestPermission()` prompt and activate `HeadTracker`.
