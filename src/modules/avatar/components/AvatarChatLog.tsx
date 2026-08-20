import { useEffect, useRef } from 'react'

export interface AvatarChatMessage {
  id: string
  role: 'user' | 'ai'
  text: string
  source?: string
  latencyMs?: number
}

interface AvatarChatLogProps {
  messages: AvatarChatMessage[]
}

export function AvatarChatLog({ messages }: AvatarChatLogProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="avatar-chat-log">
      {messages.map((message) => (
        <article key={message.id} className={`avatar-chat-bubble ${message.role}`}>
          <header className="avatar-chat-meta">
            <span>{message.role === 'user' ? 'You' : 'Avatar'}</span>
            {message.source && <small>{message.source}</small>}
            {typeof message.latencyMs === 'number' && <small>{Math.round(message.latencyMs)}ms</small>}
          </header>
          <p>{message.text}</p>
        </article>
      ))}
      <div ref={endRef} />
    </div>
  )
}
