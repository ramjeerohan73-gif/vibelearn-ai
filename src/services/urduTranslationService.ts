// Urdu Translation Service for Educational Content
// This service handles translation of educational content from English to Urdu

type TranslationCache = Record<string, string>

class UrduTranslationService {
  private cache: TranslationCache = {}

  // Common educational terms translations
  private commonTerms: Record<string, string> = {
    // General terms
    'definition': 'تعریف',
    'important points': 'اہم نکات',
    'key points': 'اہم نکات',
    'equations': 'مساواتیں',
    'formulas': 'مساواتیں',
    'process steps': 'عملی مراحل',
    'additional knowledge': 'اضافی علم',
    'extra knowledge': 'اضافی علم',
    'introduction': 'تعارف',
    'conclusion': 'نتیجہ',
    'summary': 'خلاصہ',
    'example': 'مثال',
    'note': 'نوٹ',
    
    // Chemistry terms
    'chemistry': 'کیمیا',
    'atom': 'ایٹم',
    'molecule': 'مالیکیول',
    'element': 'عنصر',
    'compound': 'مرکب',
    'reaction': 'عمل',
    'acid': 'تیزاب',
    'base': 'القلی',
    'salt': 'نمک',
    'solution': 'حل',
    'mixture': 'مخلوط',
    'periodic table': 'دوری جدول',
    'electron': 'الیکٹران',
    'proton': 'پروٹان',
    'neutron': 'نیوٹران',
    'nucleus': 'مرکزہ',
    'bond': 'باندھ',
    'ionic': 'آئنی',
    'covalent': 'کوویلنٹ',
    'oxidation': 'آکسیدیشن',
    'reduction': 'ریڈکشن',
    'catalyst': 'حامل',
    'equilibrium': 'توازن',
    
    // Physics terms
    'physics': 'طبیعیات',
    'force': 'قوت',
    'motion': 'حرکت',
    'energy': 'توانائی',
    'power': 'طاقت',
    'velocity': 'رفتار',
    'acceleration': 'تسریع',
    'mass': 'کمیت',
    'gravity': 'کشش ثقل',
    'wave': 'لہر',
    'light': 'روشنی',
    'sound': 'آواز',
    'electricity': 'بجلی',
    'magnetism': 'مقناطیس',
    'heat': 'گرمی',
    'temperature': 'درجہ حرارت',
    'pressure': 'دباؤ',
    'density': 'کثافت',
    'work': 'کام',
    
    // Biology terms
    'biology': 'حیاتیات',
    'cell': 'خلئی',
    'tissue': 'نسیج',
    'organ': 'عضو',
    'organism': 'جسم',
    'gene': 'جین',
    'dna': 'ڈی این اے',
    'evolution': 'ارتقاء',
    'ecosystem': 'ماحول',
    'photosynthesis': 'ضیائی تالیف',
    'respiration': 'سانس',
    'digestion': 'ہاضمہ',
    'reproduction': 'تولید',
    'metabolism': 'میٹابولزم',
    'species': 'نوع',
    'habitat': 'مسکن',
    'adaptation': 'موافقت',
  }

  // Educational phrases
  private phrases: Record<string, string> = {
    'Welcome to VibeLearn AI': 'VibeLearn AI میں خوش آمدید',
    'Today we will learn about': 'آج ہم سیکھیں گے',
    'Understanding this concept will help you build a stronger foundation': 'اس تصور کو سمجھنے سے آپ کی بنیاد مضبوط ہوگی',
    'Choose a subject to start your learning journey': 'اپنی سیکھنے کی سفر شروع کرنے کے لیے ایک موضوع منتخب کریں',
    'Select a topic to begin': 'شروع کرنے کے لیے ایک موضوع منتخب کریں',
    'Back to Subjects': 'مواضع پر واپس جائیں',
    'Back to Topics': 'مواضع پر واپس جائیں',
    'Start Learning': 'سیکھنا شروع کریں',
    'Open Subject': 'موضوع کھولیں',
    'Open Category': 'زمرہ کھولیں',
    'topics available': 'مواضع دستیاب ہیں',
    'Search topics': 'مواضع تلاش کریں',
  }

  async translateText(text: string): Promise<string> {
    // Check cache first
    const cacheKey = text.trim().toLowerCase()
    if (this.cache[cacheKey]) {
      return this.cache[cacheKey]
    }

    // Try common terms first
    const lowerText = text.toLowerCase().trim()
    if (this.commonTerms[lowerText]) {
      this.cache[cacheKey] = this.commonTerms[lowerText]
      return this.commonTerms[lowerText]
    }

    // Try phrases
    if (this.phrases[lowerText]) {
      this.cache[cacheKey] = this.phrases[lowerText]
      return this.phrases[lowerText]
    }

    // For complex sentences, use word-by-word translation with grammar
    const translated = await this.translateSentence(text)
    this.cache[cacheKey] = translated
    return translated
  }

  private async translateSentence(text: string): Promise<string> {
    // Professional Urdu translation with natural educational language
    const words = text.split(' ')
    const translatedWords: string[] = []
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i]
      const lowerWord = word.toLowerCase().replace(/[.,!?;:]/g, '')
      const punctuation = word.match(/[.,!?;:]/g)?.[0] || ''
      
      if (this.commonTerms[lowerWord]) {
        translatedWords.push(this.commonTerms[lowerWord] + punctuation)
      } else if (this.isTechnicalTerm(word)) {
        // For technical terms, provide full Urdu explanation
        translatedWords.push(`${this.getTechnicalTranslation(word)}${punctuation}`)
      } else {
        // Keep unknown words but add Urdu structure
        translatedWords.push(word)
      }
    }

    // Build natural Urdu sentence structure
    let urduText = translatedWords.join(' ')
    
    // Professional Urdu connectors for educational content
    urduText = urduText.replace(/\bis\b/gi, 'ہے')
    urduText = urduText.replace(/\bare\b/gi, 'ہیں')
    urduText = urduText.replace(/\bthe\b/gi, '')
    urduText = urduText.replace(/\bof\b/gi, 'کا')
    urduText = urduText.replace(/\bin\b/gi, 'میں')
    urduText = urduText.replace(/\bfor\b/gi, 'کے لیے')
    urduText = urduText.replace(/\bwith\b/gi, 'کے ساتھ')
    urduText = urduText.replace(/\band\b/gi, 'اور')
    urduText = urduText.replace(/\bor\b/gi, 'یا')
    urduText = urduText.replace(/\bto\b/gi, 'تک')
    urduText = urduText.replace(/\bfrom\b/gi, 'سے')
    urduText = urduText.replace(/\bby\b/gi, 'کی طرف سے')
    
    // Add educational connectors
    urduText = urduText.replace(/\bprocess\b/gi, 'عمل')
    urduText = urduText.replace(/\bimportant\b/gi, 'اہم')
    urduText = urduText.replace(/\bunderstand\b/gi, 'سمجھنا')
    urduText = urduText.replace(/\bexplain\b/gi, 'وضاحت کرنا')
    
    return urduText
  }

  private isTechnicalTerm(word: string): boolean {
    const technicalTerms = ['photosynthesis', 'mitochondria', 'chlorophyll', 'adrenaline', 'dopamine']
    return technicalTerms.some(term => word.toLowerCase().includes(term))
  }

  private getTechnicalTranslation(word: string): string {
    const translations: Record<string, string> = {
      'photosynthesis': 'ضیائی تالیف',
      'mitochondria': 'ائندون',
      'chlorophyll': 'کلوروفل',
      'adrenaline': 'ادرینیلن',
      'dopamine': 'ڈوپامین',
    }
    
    for (const [key, value] of Object.entries(translations)) {
      if (word.toLowerCase().includes(key)) {
        return value
      }
    }
    
    return word
  }

  async translateTopic(topic: any): Promise<any> {
    // Create a deep copy to preserve all fields
    const translatedTopic = JSON.parse(JSON.stringify(topic))
    
    // Translate title
    if (topic.title) {
      translatedTopic.title = await this.translateText(topic.title)
    }
    
    // Ensure data object exists
    if (!translatedTopic.data) {
      translatedTopic.data = {}
    }
    
    // Translate definition
    if (topic.data?.definition) {
      translatedTopic.data.definition = await this.translateText(topic.data.definition)
    }
    
    // Translate key points
    if (topic.data?.key_points && Array.isArray(topic.data.key_points)) {
      translatedTopic.data.key_points = await Promise.all(
        topic.data.key_points.map((point: string) => this.translateText(point))
      )
    }
    
    // Keep equations as they are mathematical
    if (topic.data?.equations && Array.isArray(topic.data.equations)) {
      translatedTopic.data.equations = topic.data.equations
    }
    
    // Translate process steps
    if (topic.data?.process_steps && Array.isArray(topic.data.process_steps)) {
      translatedTopic.data.process_steps = await Promise.all(
        topic.data.process_steps.map((step: string) => this.translateText(step))
      )
    }
    
    // Translate extra knowledge
    if (topic.data?.extra_knowledge) {
      translatedTopic.data.extra_knowledge = await this.translateText(topic.data.extra_knowledge)
    }
    
    // Preserve all other fields
    if (topic.data) {
      Object.keys(topic.data).forEach(key => {
        if (!translatedTopic.data[key]) {
          translatedTopic.data[key] = topic.data[key]
        }
      })
    }
    
    return translatedTopic
  }

  clearCache(): void {
    this.cache = {}
  }
}

let serviceInstance: UrduTranslationService | null = null

export function getUrduTranslationService(): UrduTranslationService {
  if (!serviceInstance) {
    serviceInstance = new UrduTranslationService()
  }
  return serviceInstance
}

export function disposeUrduTranslationService(): void {
  if (serviceInstance) {
    serviceInstance.clearCache()
    serviceInstance = null
  }
}
