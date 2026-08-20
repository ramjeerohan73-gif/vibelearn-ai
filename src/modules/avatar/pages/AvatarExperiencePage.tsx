import { useCallback, useEffect, useMemo, useState } from 'react'
import { Avatar3D } from '../components/Avatar3D'
import { AvatarChatLog, type AvatarChatMessage } from '../components/AvatarChatLog'
import { AvatarSettingsPanel } from '../components/AvatarSettingsPanel'
import { VoiceControls } from '../components/VoiceControls'
import { askAvatarAi } from '../services/avatarAiHandler'
import { speakAvatarResponse, stopAvatarSpeech } from '../services/avatarTtsService'
import '../styles/avatar.css'
import type { AvatarAnimState, AvatarSettings } from '../types/avatarTypes'
import { getStoredAvatarGender } from '../utils/avatarStorage'

function detectLanguage(text: string): 'urdu' | 'english' {
  return /[\u0600-\u06FF]/.test(text) ? 'urdu' : 'english'
}

export function AvatarExperiencePage() {
  const gender = useMemo(() => getStoredAvatarGender(), [])
  const [settings, setSettings] = useState<AvatarSettings>({ mode: 'friend', language: 'auto' })
  const [messages, setMessages] = useState<AvatarChatMessage[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Assalam o Alaikum! I am your VibeLearn AI avatar. Tap the microphone or type a question to begin.',
      source: 'system',
    },
  ])
  const [animState, setAnimState] = useState<AvatarAnimState>('idle')
  const [speaking, setSpeaking] = useState(false)
  const [lipIntensity, setLipIntensity] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return () => stopAvatarSpeech()
  }, [])

  const pushMessage = useCallback((message: AvatarChatMessage) => {
    setMessages((current) => [...current, message])
  }, [])

  const resolveTtsLanguage = useCallback(
    (question: string) => {
      if (settings.language === 'auto') return detectLanguage(question)
      return settings.language
    },
    [settings.language]
  )

  const handleQuestion = useCallback(
    async (question: string) => {
      if (!question.trim() || busy) return

      stopAvatarSpeech()
      setBusy(true)
      setAnimState('thinking')
      pushMessage({ id: `u-${Date.now()}`, role: 'user', text: question })

      try {
        const response = await askAvatarAi(question, settings, gender)
        pushMessage({
          id: `a-${Date.now()}`,
          role: 'ai',
          text: response.answer,
          source: response.source,
          latencyMs: response.latencyMs,
        })

        await speakAvatarResponse({
          text: response.answer,
          gender,
          language: resolveTtsLanguage(question),
          onStart: () => {
            setAnimState('speaking')
            setSpeaking(true)
          },
          onLipSync: setLipIntensity,
          onEnd: () => {
            setAnimState('idle')
            setSpeaking(false)
            setLipIntensity(0)
            setBusy(false)
          },
        })
      } catch (error) {
        setAnimState('idle')
        setSpeaking(false)
        setLipIntensity(0)
        setBusy(false)
        pushMessage({
          id: `e-${Date.now()}`,
          role: 'ai',
          text:
            error instanceof Error
              ? `I could not reach the AI engine: ${error.message}`
              : 'Sorry, I could not process that request right now.',
          source: 'error',
        })
      }
    },
    [busy, gender, pushMessage, resolveTtsLanguage, settings]
  )

  const handleStopSpeech = () => {
    stopAvatarSpeech()
    setSpeaking(false)
    setLipIntensity(0)
    setAnimState('idle')
    setBusy(false)
  }

  return (
    <main className="avatar-module avatar-experience-page">
      <header className="avatar-experience-header avatar-glass">
        <div>
          <p className="avatar-eyebrow">Live Session</p>
          <h1>VibeLearn AI Avatar</h1>
        </div>
        <div className="avatar-header-actions">
          <button
            type="button"
            className="avatar-neon-button avatar-neon-button--ghost"
            onClick={() => {
              window.history.pushState({}, '', '/avatar/select')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
          >
            Change Avatar
          </button>
          <button
            type="button"
            className="avatar-neon-button avatar-neon-button--ghost"
            onClick={() => {
              window.history.pushState({}, '', '/')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
          >
            Exit
          </button>
        </div>
      </header>

      <div className="avatar-experience-layout">
        <aside className="avatar-side-panel">
          <AvatarSettingsPanel settings={settings} onChange={setSettings} />
          <section className="avatar-status-card avatar-glass">
            <h2>Status</h2>
            <ul>
              <li>
                <span>Avatar</span>
                <strong className="capitalize">{gender}</strong>
              </li>
              <li>
                <span>State</span>
                <strong className={`avatar-state-pill state-${animState}`}>{animState}</strong>
              </li>
              <li>
                <span>Mode</span>
                <strong>{settings.mode === 'friend' ? 'Friend' : 'Formal'}</strong>
              </li>
              <li>
                <span>Language</span>
                <strong className="capitalize">{settings.language}</strong>
              </li>
            </ul>
            {speaking && (
              <button type="button" className="avatar-stop-speech" onClick={handleStopSpeech}>
                Stop Speaking
              </button>
            )}
          </section>
        </aside>

        <section className="avatar-stage avatar-glass">
          <Avatar3D
            gender={gender}
            animState={animState}
            speaking={speaking}
            lipIntensity={lipIntensity}
          />
          <p className="avatar-stage-caption">
            {animState === 'listening' && 'I am listening to you...'}
            {animState === 'thinking' && 'Processing your question...'}
            {animState === 'speaking' && 'Speaking response with lip sync...'}
            {animState === 'idle' && !busy && 'Ready for your next question'}
          </p>
        </section>

        <aside className="avatar-side-panel avatar-chat-side">
          <section className="avatar-chat-panel avatar-glass">
            <h2>Conversation</h2>
            <VoiceControls
              language={settings.language}
              disabled={busy}
              onListeningChange={(listening) => {
                if (listening) setAnimState('listening')
                else setAnimState((current) => (current === 'listening' ? 'idle' : current))
              }}
              onSubmitText={(text) => void handleQuestion(text)}
            />
            <AvatarChatLog messages={messages} />
          </section>
        </aside>
      </div>
    </main>
  )
}
