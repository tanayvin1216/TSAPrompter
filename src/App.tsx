import { useCallback, useEffect, useState } from 'react'
import { useAppState } from './hooks/useAppState'
import { useKeyboardControls } from './hooks/useKeyboardControls'
import { usePanelResize } from './hooks/usePanelResize'
import { useScriptStorage } from './hooks/useScriptStorage'
import { useVoiceCommands } from './hooks/useVoiceCommands'
import { useSpeechPacedScroll } from './hooks/useSpeechPacedScroll'
import { useEyeTracking } from './hooks/useEyeTracking'
import { useHandGestures } from './hooks/useHandGestures'
import { exportTxt } from './utils/exportTxt'
import type { FeatureState } from './types'
import { DEFAULT_FEATURE_STATE } from './types'
import PrivacyNotice from './components/PrivacyNotice'
import ScriptEditor from './components/ScriptEditor'
import TeleprompterDisplay from './components/TeleprompterDisplay'
import ControlBar from './components/ControlBar'
import ScriptManager from './components/ScriptManager'
import FeatureTogglePanel from './components/FeatureTogglePanel'
import VoiceCommandIndicator from './components/VoiceCommandIndicator'
import GestureIndicator from './components/GestureIndicator'
import AudioLevelMeter from './components/AudioLevelMeter'
import EyeTrackingCalibration from './components/EyeTrackingCalibration'

const SPEED_STEP = 0.25
const FONT_STEP = 4
const GESTURE_SPEED_STEP = 0.5

function App() {
  const { state, setScript, launch, returnToEdit, pause, resume, finish, restart, setSpeed, setFontSize } = useAppState()
  const { scripts, saveScript, loadScript, deleteScript } = useScriptStorage()
  const [showScriptManager, setShowScriptManager] = useState(false)
  const [features, setFeatures] = useState<FeatureState>(DEFAULT_FEATURE_STATE)

  const isInTeleprompterMode =
    state.mode === 'Playing' || state.mode === 'Paused' || state.mode === 'Done'

  const { dimensions, handleResizeStart } = usePanelResize(800, 500)

  const handleLoadScript = (id: string) => {
    const content = loadScript(id)
    if (content !== null) {
      setScript(content)
    }
  }

  const handleExport = () => {
    exportTxt(state.script, 'script')
  }

  const handleSpeedUp = () => setSpeed(state.settings.scrollSpeed + SPEED_STEP)
  const handleSpeedDown = () => setSpeed(state.settings.scrollSpeed - SPEED_STEP)
  const handleFontIncrease = () => setFontSize(state.settings.fontSize + FONT_STEP)
  const handleFontDecrease = () => setFontSize(state.settings.fontSize - FONT_STEP)

  useKeyboardControls({
    isActive: isInTeleprompterMode,
    isPlaying: state.mode === 'Playing',
    onSpeedUp: handleSpeedUp,
    onSpeedDown: handleSpeedDown,
    onFontIncrease: handleFontIncrease,
    onFontDecrease: handleFontDecrease,
    onPause: pause,
    onResume: resume,
    onRestart: restart,
  })

  const voiceEnabled = features.voiceCommands === 'active'
  const { lastCommand, isSupported: voiceSupported, error: voiceError } = useVoiceCommands({
    enabled: voiceEnabled,
    callbacks: {
      onPause: pause,
      onResume: resume,
      onSpeedUp: handleSpeedUp,
      onSpeedDown: handleSpeedDown,
      onRestart: restart,
    },
  })

  const speechPacedEnabled = features.speechPacedScroll === 'active'
  const { volumeLevel, speedMultiplier, isActive: speechIsActive, isSupported: speechSupported, error: speechError } =
    useSpeechPacedScroll({ enabled: speechPacedEnabled })

  const eyeTrackingEnabled = features.eyeTracking === 'active' || features.eyeTracking === 'calibrating'
  const {
    isSupported: eyeTrackingSupported,
    isCalibrating,
    calibrationProgress,
    gazeSpeedMultiplier,
    gazeLost,
    error: eyeTrackingError,
    recordCalibrationPoint,
  } = useEyeTracking({ enabled: eyeTrackingEnabled })

  const gesturesEnabled = features.handGestures === 'active'
  const {
    isActive: gesturesIsActive,
    isSupported: gesturesSupported,
    currentGesture,
    error: gestureError,
  } = useHandGestures({
    enabled: gesturesEnabled,
    callbacks: {
      onPause: pause,
      onResume: resume,
      onSpeedUp: () => setSpeed(state.settings.scrollSpeed + GESTURE_SPEED_STEP),
      onSpeedDown: () => setSpeed(state.settings.scrollSpeed - GESTURE_SPEED_STEP),
    },
  })

  // When eye tracking encounters an unsupported browser (AC6.5)
  useEffect(() => {
    if (eyeTrackingError && features.eyeTracking === 'active') {
      const id = setTimeout(() => {
        setFeatures(prev =>
          prev.eyeTracking === 'active'
            ? { ...prev, eyeTracking: 'unsupported' }
            : prev
        )
      }, 0)
      return () => clearTimeout(id)
    }
    return undefined
  }, [eyeTrackingError, features.eyeTracking])

  // Mirror calibration state in features (shows 'calibrating' status in toggle panel)
  useEffect(() => {
    if (features.eyeTracking === 'active' && isCalibrating) {
      const id = setTimeout(() => {
        setFeatures(prev =>
          prev.eyeTracking === 'active' ? { ...prev, eyeTracking: 'calibrating' } : prev
        )
      }, 0)
      return () => clearTimeout(id)
    }
    if (features.eyeTracking === 'calibrating' && !isCalibrating && eyeTrackingEnabled) {
      const id = setTimeout(() => {
        setFeatures(prev =>
          prev.eyeTracking === 'calibrating' ? { ...prev, eyeTracking: 'active' } : prev
        )
      }, 0)
      return () => clearTimeout(id)
    }
    return undefined
  }, [isCalibrating, features.eyeTracking, eyeTrackingEnabled])

  // Compute effective scroll speed — priority: eye tracking > speech-paced > manual
  // Eye tracking pauses scroll when gazeLost; applies gazeSpeedMultiplier otherwise
  const eyeTrackingActive = eyeTrackingEnabled && !isCalibrating
  const baseSpeed = state.settings.scrollSpeed

  const effectiveSpeed = (() => {
    if (eyeTrackingActive && state.mode === 'Playing') {
      // Gaze lost = pause (speed 0)
      if (gazeLost) return 0
      return baseSpeed * gazeSpeedMultiplier
    }
    if (speechPacedEnabled && speechIsActive && state.mode === 'Playing') {
      return baseSpeed * speedMultiplier
    }
    return baseSpeed
  })()

  const handleCalibrationComplete = useCallback(() => {
    setFeatures(prev =>
      prev.eyeTracking === 'calibrating' ? { ...prev, eyeTracking: 'active' } : prev
    )
  }, [])

  const handleFeatureToggle = (key: keyof FeatureState) => {
    setFeatures(prev => {
      // Check support before activating
      if (key === 'eyeTracking' && !eyeTrackingSupported && prev[key] === 'inactive') {
        return { ...prev, [key]: 'unsupported' }
      }
      if (key === 'voiceCommands' && !voiceSupported && prev[key] === 'inactive') {
        return { ...prev, [key]: 'unsupported' }
      }
      if (key === 'speechPacedScroll' && !speechSupported && prev[key] === 'inactive') {
        return { ...prev, [key]: 'unsupported' }
      }
      if (key === 'handGestures' && !gesturesSupported && prev[key] === 'inactive') {
        return { ...prev, [key]: 'unsupported' }
      }
      // Deactivate from calibrating too
      const isCurrentlyOn = prev[key] === 'active' || prev[key] === 'calibrating'
      const next = isCurrentlyOn ? 'inactive' : 'active'
      return { ...prev, [key]: next }
    })
  }

  // When voice recognition encounters an error, downgrade the feature status (AC7.6)
  useEffect(() => {
    if (voiceError && features.voiceCommands === 'active') {
      setFeatures(prev =>
        prev.voiceCommands === 'active'
          ? { ...prev, voiceCommands: 'unsupported' }
          : prev
      )
    }
  }, [voiceError, features.voiceCommands])

  // When speech-paced scroll encounters an error, downgrade the feature status
  useEffect(() => {
    if (speechError && features.speechPacedScroll === 'active') {
      setFeatures(prev =>
        prev.speechPacedScroll === 'active'
          ? { ...prev, speechPacedScroll: 'unsupported' }
          : prev
      )
    }
  }, [speechError, features.speechPacedScroll])

  // When hand gestures encounter an error, downgrade the feature status (AC8.6)
  useEffect(() => {
    if (gestureError && features.handGestures === 'active') {
      setFeatures(prev =>
        prev.handGestures === 'active'
          ? { ...prev, handGestures: 'unsupported' }
          : prev
      )
    }
  }, [gestureError, features.handGestures])

  return (
    <div className="hud-shell">
      {/* CRT scan line overlay — fixed, pointer-events none */}
      <div className="scan-lines" aria-hidden="true" />

      {/* Top chrome bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 24px',
          borderBottom: '1px solid #2A2A3E',
          backgroundColor: '#12121F',
        }}
      >
        <span
          style={{
            fontFamily: '"Space Grotesk", Arial, sans-serif',
            fontWeight: 700,
            fontSize: '16px',
            letterSpacing: '0.12em',
            color: '#F5A623',
            textTransform: 'uppercase',
          }}
        >
          VisionFlowStudio
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {isInTeleprompterMode && (
            <button
              onClick={returnToEdit}
              style={{
                padding: '4px 14px',
                backgroundColor: 'transparent',
                border: '1px solid #2A2A3E',
                borderRadius: '2px',
                color: '#E0E0E0',
                fontFamily: '"Space Grotesk", Arial, sans-serif',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.10em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Edit
            </button>
          )}

          <button
            onClick={() => setShowScriptManager(prev => !prev)}
            style={{
              padding: '4px 14px',
              backgroundColor: 'transparent',
              border: `1px solid ${showScriptManager ? '#F5A623' : '#2A2A3E'}`,
              borderRadius: '2px',
              color: showScriptManager ? '#F5A623' : '#E0E0E0',
              fontFamily: '"Space Grotesk", Arial, sans-serif',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.10em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Scripts
          </button>

          <span
            style={{
              fontFamily: '"JetBrains Mono", "Courier New", monospace',
              fontSize: '11px',
              color: '#00D4FF',
              letterSpacing: '0.08em',
            }}
          >
            {state.mode.toUpperCase()} — HUD v1
          </span>
        </div>
      </header>

      {/* Voice command HUD notification */}
      <VoiceCommandIndicator lastCommand={lastCommand} />

      {/* Gesture HUD notification (AC8.5) */}
      <GestureIndicator gesture={currentGesture} />

      {/* Camera preview widget — bottom-right, HUD-styled (AC8.1) */}
      {gesturesIsActive && (
        <div
          aria-label="Gesture camera preview"
          style={{
            position: 'fixed',
            bottom: '48px',
            right: '24px',
            width: '120px',
            height: '90px',
            border: '1px solid #F5A623',
            backgroundColor: '#0A0A0A',
            opacity: currentGesture !== null ? 1 : 0.5,
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'opacity 200ms',
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '9px',
              color: '#F5A623',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            CAM ACTIVE
          </span>
        </div>
      )}

      {/* Main content area */}
      <main
        style={{
          padding: '32px 24px',
          minHeight: 'calc(100vh - 100px)',
          paddingBottom: '48px',
          position: 'relative',
        }}
      >
        {state.mode === 'Edit' && (
          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <ScriptEditor
                script={state.script}
                onChange={setScript}
                onLaunch={launch}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <FeatureTogglePanel features={features} onToggle={handleFeatureToggle} />
              {showScriptManager && (
                <ScriptManager
                  scripts={scripts}
                  currentScript={state.script}
                  onSave={(name) => saveScript(state.script, name)}
                  onLoad={handleLoadScript}
                  onDelete={deleteScript}
                  onExport={handleExport}
                />
              )}
            </div>
          </div>
        )}

        {isInTeleprompterMode && (
          <div
            style={{
              position: 'relative',
              width: `${dimensions.width}px`,
              maxWidth: '100%',
              border: '1px solid #2A2A3E',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div style={{ height: `${dimensions.height}px`, position: 'relative' }}>
              <TeleprompterDisplay
                script={state.script}
                isPlaying={state.mode === 'Playing'}
                scrollSpeed={effectiveSpeed}
                fontSize={state.settings.fontSize}
                onFinish={finish}
              />

              {state.mode === 'Done' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(10, 10, 10, 0.85)',
                    gap: '16px',
                  }}
                >
                  <p
                    style={{
                      fontFamily: '"Space Grotesk", Arial, sans-serif',
                      fontSize: '13px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#00FF88',
                    }}
                  >
                    Script Complete
                  </p>
                  <button
                    onClick={restart}
                    style={{
                      padding: '10px 32px',
                      backgroundColor: '#F5A623',
                      color: '#0A0A0A',
                      border: 'none',
                      borderRadius: '2px',
                      fontFamily: '"Space Grotesk", Arial, sans-serif',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    Restart
                  </button>
                </div>
              )}
            </div>

            {/* ControlBar with speed/font controls and optional audio meter */}
            <div style={{ display: 'flex', alignItems: 'stretch' }}>
              <ControlBar
                speed={state.settings.scrollSpeed}
                fontSize={state.settings.fontSize}
                onSpeedUp={handleSpeedUp}
                onSpeedDown={handleSpeedDown}
                onFontIncrease={handleFontIncrease}
                onFontDecrease={handleFontDecrease}
              />
              {speechPacedEnabled && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 24px',
                    backgroundColor: '#12121F',
                    borderTop: '1px solid #2A2A3E',
                  }}
                >
                  <AudioLevelMeter volumeLevel={volumeLevel} isActive={speechIsActive} />
                </div>
              )}
            </div>

            {/* Resize handle — bottom-right drag corner */}
            <div
              onMouseDown={handleResizeStart}
              title="Drag to resize"
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '16px',
                height: '16px',
                cursor: 'se-resize',
                borderLeft: '1px solid #2A2A3E',
                borderTop: '1px solid #2A2A3E',
                backgroundColor: '#1A1A2E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Resize teleprompter panel"
            />
          </div>
        )}
      </main>

      {/* Privacy notice — persistent, bottom of screen */}
      <PrivacyNotice />

      {/* Eye tracking calibration overlay — fullscreen, appears when calibrating (AC6.1) */}
      {isCalibrating && eyeTrackingEnabled && (
        <EyeTrackingCalibration
          progress={calibrationProgress}
          onPointClick={recordCalibrationPoint}
          onComplete={handleCalibrationComplete}
        />
      )}

      {/* GAZE LOST badge — top-right corner, visible when gaze is lost (AC6.3) */}
      {eyeTrackingActive && gazeLost && (
        <div
          aria-live="assertive"
          aria-label="Gaze lost"
          style={{
            position: 'fixed',
            top: '48px',
            right: '24px',
            padding: '6px 14px',
            backgroundColor: '#0A0A0A',
            border: '1px solid #FF3B3B',
            color: '#FF3B3B',
            fontFamily: '"JetBrains Mono", "Courier New", monospace',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            zIndex: 90,
            boxShadow: '0 0 8px rgba(255,59,59,0.4)',
          }}
        >
          GAZE LOST
        </div>
      )}

      {/* Eye tracking error notice (AC6.5) */}
      {eyeTrackingError && features.eyeTracking === 'unsupported' && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            top: '48px',
            right: '24px',
            maxWidth: '320px',
            padding: '12px 16px',
            backgroundColor: '#0A0A0A',
            border: '1px solid #F5A623',
            color: '#E0E0E0',
            fontFamily: '"JetBrains Mono", "Courier New", monospace',
            fontSize: '11px',
            letterSpacing: '0.06em',
            zIndex: 90,
          }}
        >
          <span style={{ color: '#F5A623', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
            EYE TRACKING UNAVAILABLE
          </span>
          {eyeTrackingError}
        </div>
      )}
    </div>
  )
}

export default App
