// Tier A: Study data cache
let studyDataCache = null
let studyDataLoadPromise = null

// Tier B: Community conversations
const COMMUNITY_KEY = 'vibelearn_community_conversations'
const MAX_COMMUNITY_ENTRIES = 10000

// Tier C: Gemini API
const API_KEY = '' // Empty - ready to be filled

// Load and cache study data (Tier A)
async function loadStudyData() {
  if (studyDataCache) return studyDataCache
  if (studyDataLoadPromise) return studyDataLoadPromise

  studyDataLoadPromise = fetch('/data/visualization/all subject data and UI.json')
    .then(res => res.json())
    .then(data => {
      studyDataCache = data
      return data
    })
    .catch(error => {
      console.error('Error loading study data:', error)
      return null
    })

  return studyDataLoadPromise
}

// Search Tier A: Study data
async function searchTierA(question) {
  const startTime = performance.now()
  const data = await loadStudyData()
  if (!data) return null

  const questionLower = question.toLowerCase()
  const keywords = questionLower.split(/\s+/).filter(w => w.length > 3)

  // Search through all subjects and topics
  for (const subjectName in data.subjects) {
    const subject = data.subjects[subjectName]
    for (const topic of subject.topics) {
      const titleLower = topic.title.toLowerCase()
      const definitionLower = (topic.data?.definition || '').toLowerCase()
      const contentLower = (topic.data?.full_content || '').toLowerCase()

      // Check for keyword matches
      const matchCount = keywords.filter(kw => 
        titleLower.includes(kw) || 
        definitionLower.includes(kw) || 
        contentLower.includes(kw)
      ).length

      if (matchCount >= 2) {
        const answer = topic.data?.definition || topic.data?.full_content || topic.title
        return {
          source: '📚 From Study Data',
          answer: summarizeAnswer(answer),
          tier: 'A',
          duration: performance.now() - startTime
        }
      }
    }
  }

  return null
}

// Get community conversations (Tier B)
function getCommunityConversations() {
  try {
    const stored = localStorage.getItem(COMMUNITY_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Error reading community conversations:', error)
    return []
  }
}

// Save to community conversations (Tier B)
function saveToCommunityConversations(question, answer) {
  try {
    const conversations = getCommunityConversations()
    conversations.push({ question, answer, timestamp: Date.now() })
    
    // Circular buffer - keep only last MAX_COMMUNITY_ENTRIES
    if (conversations.length > MAX_COMMUNITY_ENTRIES) {
      conversations.splice(0, conversations.length - MAX_COMMUNITY_ENTRIES)
    }
    
    localStorage.setItem(COMMUNITY_KEY, JSON.stringify(conversations))
  } catch (error) {
    console.error('Error saving community conversation:', error)
  }
}

// Search Tier B: Community conversations
async function searchTierB(question) {
  const startTime = performance.now()
  const conversations = getCommunityConversations()
  const questionLower = question.toLowerCase()

  // Search for matching questions
  for (const conv of conversations) {
    const convQuestionLower = conv.question.toLowerCase()
    
    // Check for substring or keyword match
    if (convQuestionLower.includes(questionLower) || 
        questionLower.includes(convQuestionLower) ||
        hasKeywordMatch(questionLower, convQuestionLower)) {
      return {
        source: '💬 From Community Knowledge',
        answer: summarizeAnswer(conv.answer),
        tier: 'B',
        duration: performance.now() - startTime
      }
    }
  }

  return null
}

// Check for keyword match
function hasKeywordMatch(q1, q2) {
  const words1 = q1.split(/\s+/).filter(w => w.length > 3)
  const words2 = q2.split(/\s+/).filter(w => w.length > 3)
  const matchCount = words1.filter(w => words2.includes(w)).length
  return matchCount >= 2
}

// Summarize answer based on difficulty level
function summarizeAnswer(answer, maxLength = 200) {
  const { getDifficultyLength } = require('./settingsManager')
  const maxSentences = getDifficultyLength()
  
  // Split into sentences
  const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0)
  
  if (sentences.length <= maxSentences) {
    return answer.trim()
  }
  
  return sentences.slice(0, maxSentences).join('. ') + '.'
}

// Call Gemini API (Tier C)
async function callGeminiAPI(question) {
  if (!API_KEY) {
    return {
      source: '🔮 AI is thinking... (API connection required)',
      answer: 'Please configure the Gemini API key to enable advanced AI responses.',
      tier: 'C',
      duration: 0
    }
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: question
            }]
          }]
        })
      }
    )

    const data = await response.json()
    
    if (data.candidates && data.candidates[0]) {
      const answer = data.candidates[0].content.parts[0].text
      return {
        source: '🤖 From AI Model',
        answer: summarizeAnswer(answer),
        tier: 'C',
        duration: 0
      }
    }

    return {
      source: '🔮 AI Error',
      answer: 'Unable to get response from AI model.',
      tier: 'C',
      duration: 0
    }
  } catch (error) {
    console.error('Gemini API error:', error)
    return {
      source: '🔮 AI Error',
      answer: 'Error connecting to AI model.',
      tier: 'C',
      duration: 0
    }
  }
}

// Main response engine - tries all three tiers
export async function getAIResponse(question) {
  const startTime = performance.now()

  // Try Tier A first
  const tierAResult = await searchTierA(question)
  if (tierAResult) {
    saveToCommunityConversations(question, tierAResult.answer)
    return tierAResult
  }

  // Try Tier B second
  const tierBResult = await searchTierB(question)
  if (tierBResult) {
    return tierBResult
  }

  // Try Tier C last
  const tierCResult = await callGeminiAPI(question)
  if (tierCResult) {
    saveToCommunityConversations(question, tierCResult.answer)
  }

  return tierCResult
}

// Preload study data for faster responses
export function preloadStudyData() {
  loadStudyData()
}
