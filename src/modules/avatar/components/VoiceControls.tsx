import { useRef } from 'react'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import type { AvatarLanguageMode } from '../types/avatarTypes'
import { AvatarWaveform } from './AvatarWaveform'

interface VoiceControlsProps {
  language: AvatarLanguageMode
  disabled: boolean
  onListeningChange: (listening: boolean) => void
  onSubmitText: (text: string) => void
}

export function VoiceControls({ language, disabled, onListeningChange, onSubmitText }: VoiceControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const { status, interimText, errorMessage, isListening, toggleListening } = useSpeechRecognition({
    language,
    disabled,
    onFinalTranscript: (text) => {
      onListeningChange(false)
      onSubmitText(text)
    },
  })

  const handleMicToggle = () => {
    onListeningChange(!isListening)
    toggleListening()
  }

  return (
    <section className="avatar-voice-panel">
      <div className="avatar-voice-top">
        <button
          type="button"
          className={`avatar-mic-button${isListening ? ' is-listening' : ''}`}
          onClick={handleMicToggle}
          disabled={disabled || status === 'unsupported'}
          aria-label={isListening ? 'Stop listening' : 'Start microphone'}
        >
          {isListening ? '■' : '🎙️'}
        </button>
        <div className="avatar-voice-meta">
          <p className="avatar-voice-label">{isListening ? 'Listening...' : 'Tap mic to speak'}</p>
          <AvatarWaveform active={isListening} />
        </div>
      </div>

      {interimText && <p className="avatar-interim-text">"{interimText}"</p>}
      {errorMessage && <p className="avatar-voice-error">{errorMessage}</p>}

      <form
        className="avatar-voice-form"
        onSubmit={(event) => {
          event.preventDefault()
          const value = inputRef.current?.value.trim()
          if (!value || disabled) return
          onSubmitText(value)
          if (inputRef.current) inputRef.current.value = ''
        }}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder="Or type your question here..."
          disabled={disabled}
          aria-label="Question input"
        />
        <button type="submit" className="avatar-neon-button" disabled={disabled}>
          Send
        </button>
      </form>
    </section>
  )
}
