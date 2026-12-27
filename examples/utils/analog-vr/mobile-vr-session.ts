import type { HeadTracker } from './head-tracker.ts'
import type { StereoBarrelRenderer } from './stereo-barrel-renderer.ts'
import { ANALOG_VR_DEFAULTS } from './types.ts'

interface ScreenOrientationWithLock {
  lock?: (orientation: string) => Promise<void>
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinel>
  }
}

export interface MobileVRSessionOptions {
  stereo: StereoBarrelRenderer
  headTracker: HeadTracker
  onStateChange?: () => void
}

export class MobileVRSession {
  private readonly stereo: StereoBarrelRenderer
  private readonly headTracker: HeadTracker
  private readonly onStateChange?: () => void

  private readonly dividerEl: HTMLDivElement
  private readonly actionBtn: HTMLButtonElement

  private wakeLock: WakeLockSentinel | null = null
  private disposed = false

  private readonly handleVisibilityChange = (): void => {
    if (
      document.visibilityState === 'visible'
      && this.stereo.isStereoEnabled()
    ) {
      void this.requestWakeLock()
    }
  }

  private readonly handleFullscreenChange = (): void => {
    if (!document.fullscreenElement && this.stereo.isStereoEnabled()) {
      this.syncOverlay()
    }
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) {
      return
    }

    const key = event.key.toLowerCase()

    if (key === 'v') {
      this.toggleStereo()

      return
    }

    if (key === 'r') {
      this.headTracker.recenter()
      this.notifyChange()

      return
    }

    if (event.key === '[') {
      this.stereo.setK1(this.stereo.getK1() - ANALOG_VR_DEFAULTS.k1Step)
      this.notifyChange()

      return
    }

    if (event.key === ']') {
      this.stereo.setK1(this.stereo.getK1() + ANALOG_VR_DEFAULTS.k1Step)
      this.notifyChange()

      return
    }

    if (event.key === '-') {
      this.stereo.setIpdOffset(
        this.stereo.getIpdOffset() - ANALOG_VR_DEFAULTS.ipdStep,
      )
      this.notifyChange()

      return
    }

    if (event.key === '=' || event.key === '+') {
      this.stereo.setIpdOffset(
        this.stereo.getIpdOffset() + ANALOG_VR_DEFAULTS.ipdStep,
      )
      this.notifyChange()
    }
  }

  constructor(options: MobileVRSessionOptions) {
    this.stereo = options.stereo
    this.headTracker = options.headTracker
    this.onStateChange = options.onStateChange

    this.dividerEl = this.createDividerEl()
    this.actionBtn = this.createActionButton()

    document.body.append(this.dividerEl, this.actionBtn)

    window.addEventListener('keydown', this.handleKeyDown)
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
    document.addEventListener('fullscreenchange', this.handleFullscreenChange)

    this.syncOverlay()
  }

  async enterVR(): Promise<void> {
    await this.headTracker.enableGyro()
    this.stereo.setStereoEnabled(true)
    this.headTracker.recenter()
    this.syncOverlay()
    this.notifyChange()

    await this.requestWakeLock()
    await this.requestFullscreen()
    await this.lockLandscape()
  }

  exitVR(): void {
    this.stereo.setStereoEnabled(false)
    this.headTracker.disableGyro()
    this.releaseWakeLock()

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }

    this.syncOverlay()
    this.notifyChange()
  }

  toggleStereo(): void {
    const nextStereo = !this.stereo.isStereoEnabled()

    this.stereo.setStereoEnabled(nextStereo)

    if (nextStereo) {
      void this.requestWakeLock()
    } else {
      this.releaseWakeLock()
    }

    this.syncOverlay()
    this.notifyChange()
  }

  syncOverlay(): void {
    const isStereo = this.stereo.isStereoEnabled()

    this.dividerEl.style.display = isStereo ? 'block' : 'none'
    this.actionBtn.textContent = isStereo ? 'Exit VR' : 'Enter VR'

    if (isStereo) {
      this.actionBtn.style.top = '12px'
      this.actionBtn.style.left = '12px'
      this.actionBtn.style.bottom = 'auto'
      this.actionBtn.style.right = 'auto'
      this.actionBtn.style.transform = 'none'
      this.actionBtn.style.opacity = '0.65'
    } else {
      this.actionBtn.style.top = 'auto'
      this.actionBtn.style.left = '50%'
      this.actionBtn.style.bottom = '16px'
      this.actionBtn.style.right = 'auto'
      this.actionBtn.style.transform = 'translateX(-50%)'
      this.actionBtn.style.opacity = '1'
    }
  }

  dispose(): void {
    if (this.disposed) {
      return
    }

    this.disposed = true
    window.removeEventListener('keydown', this.handleKeyDown)
    document.removeEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    )
    document.removeEventListener(
      'fullscreenchange',
      this.handleFullscreenChange,
    )
    this.releaseWakeLock()
    this.dividerEl.remove()
    this.actionBtn.remove()
  }

  private notifyChange(): void {
    this.onStateChange?.()
  }

  private createDividerEl(): HTMLDivElement {
    const el = document.createElement('div')

    Object.assign(el.style, {
      position: 'fixed',
      top: '0',
      bottom: '0',
      left: '50%',
      width: '1px',
      background: 'rgba(226, 232, 240, 0.35)',
      pointerEvents: 'none',
      display: 'none',
      zIndex: '20',
    })

    return el
  }

  private createActionButton(): HTMLButtonElement {
    const btn = document.createElement('button')

    btn.type = 'button'
    btn.textContent = 'Enter VR'

    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '16px',
      left: '50%',
      transform: 'translateX(-50%)',
      padding: '10px 16px',
      border: '1px solid rgba(68, 221, 193, 0.55)',
      borderRadius: '9999px',
      background: 'rgba(12, 17, 27, 0.85)',
      color: '#e2e8f0',
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      fontWeight: '600',
      letterSpacing: '0.02em',
      cursor: 'pointer',
      zIndex: '30',
      backdropFilter: 'blur(8px)',
    })

    btn.addEventListener('pointerdown', (event) => {
      event.stopPropagation()
    })
    btn.addEventListener('pointerup', (event) => {
      event.stopPropagation()
    })
    btn.addEventListener('click', (event) => {
      event.stopPropagation()

      if (this.stereo.isStereoEnabled()) {
        this.exitVR()
      } else {
        void this.enterVR()
      }
    })

    return btn
  }

  private async requestFullscreen(): Promise<void> {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      // Fullscreen may be blocked inside iframes or by browser policy
    }
  }

  private async lockLandscape(): Promise<void> {
    try {
      const orientation = window.screen?.orientation as
        | ScreenOrientationWithLock
        | undefined

      if (orientation?.lock) {
        await orientation.lock('landscape')
      }
    } catch {
      // Orientation lock is not supported on all browsers
    }
  }

  private async requestWakeLock(): Promise<void> {
    try {
      const nav = navigator as unknown as NavigatorWithWakeLock

      if (nav.wakeLock && !this.wakeLock) {
        this.wakeLock = await nav.wakeLock.request('screen')
        this.wakeLock.addEventListener('release', () => {
          this.wakeLock = null
        })
      }
    } catch {
      // Wake Lock is optional
    }
  }

  private releaseWakeLock(): void {
    if (!this.wakeLock) {
      return
    }

    const sentinel = this.wakeLock

    this.wakeLock = null
    sentinel.release().catch(() => {})
  }
}
