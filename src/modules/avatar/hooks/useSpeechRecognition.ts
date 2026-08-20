import { useCallback, useEffect, useRef, useState } from 'react'
import type { AvatarLanguageMode } from '../types/avatarTypes'

type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error' | 'unsupported'

interface UseSpeechRecognitionOptions {
  language: AvatarLanguageMode
  onFinalTranscript: (text: string) => void
  disabled?: boolean
}

type BrowserSpeechRecognitionResult = {
  isFinal: boolean
  [index: number]: { transcript?: string }
}

type BrowserSpeechRecognitionEvent = {
  resultIndex: number
  results: {
    length: number
    [index: number]: BrowserSpeechRecognitionResult
  }
}

type BrowserSpeechRecognitionError = {
  error: string
}

type BrowserSpeechRecognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null
  onerror: ((event: BrowserSpeechRecognitionError) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function resolveRecognitionLang(language: AvatarLanguageMode) {
  if (language === 'urdu') return 'ur-PK'
  if (language === 'english') return 'en-US'
  return 'en-US'
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
  disabled = false,
}: UseSpeechRecognitionOptions) {
  const [status, setStatus] = useState<RecognitionStatus>('idle')
  const [interimText, setInterimText] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const listeningRef = useRef(false)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)

  const stopListening = useCallback(() => {
    listeningRef.current = false
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setStatus('idle')
    setInterimText('')
  }, [])

  const startListening = useCallback(() => {
    if (disabled) return

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition
    }
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition

    if (!SpeechRecognitionCtor) {
      setStatus('unsupported')
      setErrorMessage('Speech recognition is not supported in this browser.')
      return
    }

    stopListening()
    listeningRef.current = true
    setErrorMessage('')
    setStatus('listening')

    const recognition = new SpeechRecognitionCtor()
    recognition.lang = resolveRecognitionLang(language)
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1
    recognitionRef.current = recognition

    recognition.onresult = (event) => {
      let interim = ''
      let finalText = ''

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        const transcript = result[0]?.transcript?.trim() ?? ''
        if (!transcript) continue
        if (result.isFinal) finalText += `${transcript} `
        else interim += `${transcript} `
      }

      setInterimText(interim.trim())

      if (finalText.trim()) {
        setStatus('processing')
        onFinalTranscript(finalText.trim())
        stopListening()
      }
    }

    recognition.onerror = (event) => {
      const message =
        event.error === 'not-allowed'
          ? 'Microphone permission denied. Please allow mic access.'
          : event.error === 'no-speech'
            ? 'No speech detected. Try again.'
            : `Speech recognition error: ${event.error}`
      setErrorMessage(message)
      setStatus('error')
      stopListening()
    }

    recognition.onend = () => {
      if (listeningRef.current) {
        setStatus('idle')
        listeningRef.current = false
      }
    }

    recognition.start()
  }, [disabled, language, onFinalTranscript, stopListening])

  const toggleListening = useCallback(() => {
    if (status === 'listening') stopListening()
    else startListening()
  }, [startListening, status, stopListening])

  useEffect(() => () => stopListening(), [stopListening])

  return {
    status,
    interimText,
    errorMessage,
    isListening: status === 'listening',
    startListening,
    stopListening,
    toggleListening,
  }
}
