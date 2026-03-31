// Type declarations for webgazer npm package
// WebGazer.js: https://webgazer.cs.brown.edu/
// NOTE: We load WebGazer via <script> tag (not npm) to avoid TF.js backend conflicts.
// window.webgazer is declared below so TypeScript knows about the global.

export interface GazePrediction {
  x: number
  y: number
  all?: Array<{ x: number; y: number }>
}

export type GazeListenerCallback = (
  data: GazePrediction | null,
  elapsedTime: number
) => void

export interface WebGazerInstance {
  /** Set listener called on each gaze prediction tick */
  setGazeListener(callback: GazeListenerCallback): WebGazerInstance

  /** Remove the current gaze listener */
  clearGazeListener(): WebGazerInstance

  /** Begin the WebGazer pipeline (starts camera) */
  begin(): Promise<WebGazerInstance>

  /** Pause prediction (camera stays on) */
  pause(): WebGazerInstance

  /** Resume prediction after pause */
  resume(): WebGazerInstance

  /** Fully stop WebGazer and release the camera */
  end(): void

  /** Record a calibration click at screen coordinates */
  recordScreenPosition(x: number, y: number, eventType?: string): WebGazerInstance

  /** Show/hide the prediction dot overlay */
  showPredictionPoints(show: boolean): WebGazerInstance

  /** Show/hide the camera feed overlay */
  showVideoPreview(show: boolean): WebGazerInstance

  /** Show/hide the face overlay */
  showFaceOverlay(show: boolean): WebGazerInstance

  /** Show/hide the face feedback box */
  showFaceFeedbackBox(show: boolean): WebGazerInstance

  /** Apply Kalman filter for gaze smoothing */
  applyKalmanFilter?(enabled: boolean): WebGazerInstance

  /** Whether the model has been initialized */
  isReady(): boolean

  /** Get the most recent gaze prediction synchronously */
  getCurrentPrediction(): Promise<GazePrediction | null>
}

// Global declaration — WebGazer is loaded via <script> tag and attaches to window
declare global {
  interface Window {
    webgazer: WebGazerInstance | undefined
  }
}

// Legacy module declaration for any remaining npm import usage
declare module 'webgazer' {
  export type { GazePrediction, GazeListenerCallback, WebGazerInstance }
  const webgazer: WebGazerInstance
  export default webgazer
}
