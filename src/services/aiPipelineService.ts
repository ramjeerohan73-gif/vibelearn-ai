import { searchLocalEducationalContent } from './localKnowledgeService'
import { getConversationMemoryService } from './conversationMemoryService'

export type AIResponse = {
  content: string
  source: 'curriculum' | 'conversation' | 'api' | 'fallback'
  confidence: number
  metadata?: {
    topic?: string
    subject?: string
    language: string
  }
}

export type AIProvider = 'openai' | 'gemini' | 'disabled'

export interface AIProviderConfig {
  provider: AIProvider
  apiKey?: string
  model?: string
  enabled: boolean
}

export interface AIRequest {
  question: string
  language: string
  mode: 'friend' | 'teacher' | 'professor' | 'brother'
  studentId: string
  sessionId: string
}

class AIPipelineService {
  private providerConfig: AIProviderConfig = {
    provider: 'disabled',
    enabled: false,
  }

  constructor() {
    this.loadProviderConfig()
    this.autoConfigureFromEnv()
  }

  private autoConfigureFromEnv(): void {
    // Auto-configure from environment variables if not already set
    if (!this.providerConfig.enabled || !this.providerConfig.apiKey) {
      const geminiApiKey = import.meta.env.GEMINI_API_KEY || ''
      if (geminiApiKey) {
        this.providerConfig = {
          provider: 'gemini',
          apiKey: geminiApiKey,
          model: 'gemini-2.0-flash',
          enabled: true,
        }
        this.saveProviderConfig()
        console.log('AI Pipeline auto-configured with Gemini API')
      }
    }
  }

  private loadProviderConfig(): void {
    try {
      const stored = localStorage.getItem('vibelearn_ai_provider_config')
      if (stored) {
        this.providerConfig = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to load AI provider config:', error)
    }
  }

  private saveProviderConfig(): void {
    try {
      localStorage.setItem('vibelearn_ai_provider_config', JSON.stringify(this.providerConfig))
    } catch (error) {
      console.error('Failed to save AI provider config:', error)
    }
  }

  public setProviderConfig(config: Partial<AIProviderConfig>): void {
    this.providerConfig = { ...this.providerConfig, ...config }
    this.saveProviderConfig()
  }

  public getProviderConfig(): AIProviderConfig {
    return { ...this.providerConfig }
  }

  public isProviderEnabled(): boolean {
    return this.providerConfig.enabled && !!this.providerConfig.apiKey
  }

  /**
   * LAYER A: Primary Knowledge System
   * Searches the curriculum knowledge database for answers
   */
  private async layerACurriculumSearch(question: string, language: string): Promise<AIResponse | null> {
    try {
      const result = await searchLocalEducationalContent(question)
      
      if (result && result.score > 0) {
        // Adapt the response based on language
        const adaptedContent = this.adaptResponseForLanguage(result.answer, language)
        
        return {
          content: adaptedContent,
          source: 'curriculum',
          confidence: Math.min(0.95, result.score / 10),
          metadata: {
            topic: result.title,
            subject: result.subject,
            language,
          },
        }
      }
    } catch (error) {
      console.error('Layer A search failed:', error)
    }
    
    return null
  }

  /**
   * LAYER B: Conversation Memory Database
   * Searches past conversations for similar questions
   */
  private async layerBConversationSearch(
    question: string,
    studentId: string,
    language: string
  ): Promise<AIResponse | null> {
    try {
      const conversationService = getConversationMemoryService()
      
      // Find similar question from past conversations
      const similarResponse = conversationService.findSimilarQuestion(studentId, question, language)
      
      if (similarResponse) {
        return {
          content: similarResponse.content,
          source: 'conversation',
          confidence: 0.85,
          metadata: {
            language,
          },
        }
      }
    } catch (error) {
      console.error('Layer B search failed:', error)
    }
    
    return null
  }

  /**
   * LAYER C: Future AI API Layer
   * Uses OpenAI or Gemini API for answers
   * Currently DISABLED - will activate when API key is provided
   */
  private async layerCApiSearch(request: AIRequest): Promise<AIResponse | null> {
    if (!this.isProviderEnabled()) {
      return null
    }

    try {
      const response = await this.callAIProvider(request)
      return response
    } catch (error) {
      console.error('Layer C API call failed:', error)
      return null
    }
  }

  private async callAIProvider(request: AIRequest): Promise<AIResponse | null> {
    const { provider, apiKey, model } = this.providerConfig
    
    if (!apiKey) return null

    // Build system prompt based on mode
    const systemPrompt = this.buildSystemPrompt(request.mode, request.language)
    
    if (provider === 'openai') {
      return await this.callOpenAI(apiKey, model || 'gpt-4', systemPrompt, request.question, request.language)
    } else if (provider === 'gemini') {
      return await this.callGemini(apiKey, model || 'gemini-2.0-flash', systemPrompt, request.question, request.language)
    }
    
    return null
  }

  private buildSystemPrompt(mode: string, language: string): string {
    const modeInstructions: Record<string, string> = {
      friend: 'You are a friendly, casual AI tutor. Use informal language, be encouraging, and make learning fun. Use emojis occasionally.',
      teacher: 'You are a professional teacher. Be clear, structured, and educational. Use examples and explain concepts step by step.',
      professor: 'You are a university professor. Be formal, academic, and thorough. Provide deep insights and advanced explanations.',
      brother: 'You are like an older brother/sister. Be supportive, practical, and relatable. Give real-world advice and keep it simple.',
    }

    const baseInstruction = modeInstructions[mode] || modeInstructions.teacher
    const languageInstruction = this.getLanguageInstruction(language)
    
    return `${baseInstruction}\n\n${languageInstruction}\n\nKeep responses concise but informative. Focus on educational content.`
  }

  private getLanguageInstruction(language: string): string {
    if (language.startsWith('en')) {
      return 'Respond in English.'
    } else if (language.startsWith('es')) {
      return 'Responde en español.'
    } else if (language.startsWith('fr')) {
      return 'Répondez en français.'
    } else if (language.startsWith('de')) {
      return 'Antworte auf Deutsch.'
    } else if (language.startsWith('hi')) {
      return 'हिंदी में उत्तर दें।'
    } else if (language.startsWith('ur')) {
      return 'اردو میں جواب دیں۔'
    } else if (language.startsWith('zh')) {
      return '用中文回答。'
    } else if (language.startsWith('ja')) {
      return '日本語で答えてください。'
    } else if (language.startsWith('ko')) {
      return '한국어로 답변하세요.'
    } else if (language.startsWith('ar')) {
      return 'أجب باللغة العربية.'
    } else {
      return 'Respond in the same language as the question.'
    }
  }

  private async callOpenAI(
    apiKey: string,
    model: string,
    systemPrompt: string,
    question: string,
    language: string
  ): Promise<AIResponse | null> {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: question },
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'

      return {
        content,
        source: 'api',
        confidence: 0.9,
        metadata: { language },
      }
    } catch (error) {
      console.error('OpenAI API call failed:', error)
      return null
    }
  }

  private async callGemini(
    apiKey: string,
    model: string,
    systemPrompt: string,
    question: string,
    language: string
  ): Promise<AIResponse | null> {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser: ${question}` }] },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      })

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '')
        console.error('Gemini API error:', response.status, errorBody)
        throw new Error(`Gemini API error: ${response.status} - ${errorBody.slice(0, 200)}`)
      }

      const data = await response.json()
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I apologize, but I could not generate a response.'

      return {
        content,
        source: 'api',
        confidence: 0.9,
        metadata: { language },
      }
    } catch (error) {
      console.error('Gemini API call failed:', error)
      // Return error response instead of null to prevent stuck states
      return {
        content: `Error: ${error instanceof Error ? error.message : 'Failed to connect to AI service'}. Please try again.`,
        source: 'fallback',
        confidence: 0,
        metadata: { language },
      }
    }
  }

  private adaptResponseForLanguage(content: string, _language: string): string {
    // In a real implementation, this would use translation APIs
    // For now, we return the content as-is since the curriculum is primarily in English
    return content
  }

  private getFallbackResponse(language: string): AIResponse {
    const fallbackMessages: Record<string, string> = {
      en: "I'm sorry, I couldn't find a specific answer to your question in my knowledge base. Could you rephrase it or ask about a different topic?",
      es: "Lo siento, no pude encontrar una respuesta específica a tu pregunta en mi base de conocimientos. ¿Podrías reformularla o preguntar sobre otro tema?",
      fr: "Je suis désolé, je n'ai pas pu trouver de réponse spécifique à votre question dans ma base de connaissances. Pourriez-vous la reformuler ou poser une question sur un autre sujet?",
      hi: "मुझे खेद है, मैं अपने ज्ञान आधार में आपके प्रश्न का कोई विशिष्ट उत्तर नहीं ढूंढ सका। क्या आप इसे दोबारा बता सकते हैं या किसी अन्य विषय के बारे में पूछ सकते हैं?",
      ur: "معاف کیجئے گا، میں اپنے علمی ڈیٹا بیس میں آپ کے سوال کا کوئی مخصوص جواب نہیں ڈھونڈ سکا۔ کیا آپ اسے دوبارہ بیان کر سکتے ہیں یا کسی دوسرے موضوع کے بارے میں پوچھ سکتے ہیں؟",
    }

    const message = fallbackMessages[language.split('-')[0]] || fallbackMessages.en

    return {
      content: message,
      source: 'fallback',
      confidence: 0.3,
      metadata: { language },
    }
  }

  /**
   * Main pipeline method that processes requests through all layers
   */
  public async processRequest(request: AIRequest): Promise<AIResponse> {
    // Save user question to conversation memory
    const conversationService = getConversationMemoryService()
    conversationService.addMessage(request.sessionId, 'user', request.question, request.language)

    // Layer A: Search curriculum knowledge
    const layerAResult = await this.layerACurriculumSearch(request.question, request.language)
    if (layerAResult && layerAResult.confidence > 0.5) {
      conversationService.addMessage(request.sessionId, 'assistant', layerAResult.content, request.language)
      return layerAResult
    }

    // Layer B: Search conversation memory
    const layerBResult = await this.layerBConversationSearch(request.question, request.studentId, request.language)
    if (layerBResult) {
      conversationService.addMessage(request.sessionId, 'assistant', layerBResult.content, request.language)
      return layerBResult
    }

    // Layer C: Call AI API (if enabled)
    const layerCResult = await this.layerCApiSearch(request)
    if (layerCResult) {
      conversationService.addMessage(request.sessionId, 'assistant', layerCResult.content, request.language)
      return layerCResult
    }

    // Fallback response
    const fallback = this.getFallbackResponse(request.language)
    conversationService.addMessage(request.sessionId, 'assistant', fallback.content, request.language)
    return fallback
  }

  public dispose(): void {
    // Cleanup if needed
  }
}

let serviceInstance: AIPipelineService | null = null

export function getAIPipelineService(): AIPipelineService {
  if (!serviceInstance) {
    serviceInstance = new AIPipelineService()
  }
  return serviceInstance
}

export function disposeAIPipelineService(): void {
  if (serviceInstance) {
    serviceInstance.dispose()
    serviceInstance = null
  }
}
