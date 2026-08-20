const boardYears = {
  'AKUEB - Aga Khan University Examination Board': ['AKUEB 2019', 'AKUEB 2021', 'AKUEB 2023'],
  'FBISE - Federal Board': ['FBISE 2020', 'FBISE 2022', 'FBISE 2024'],
  'BISE Lahore': ['BISE Lahore 2018', 'BISE Lahore 2021', 'BISE Lahore 2023'],
  'BISE Karachi': ['BISE Karachi 2019', 'BISE Karachi 2022', 'BISE Karachi 2024'],
  'BISE Rawalpindi': ['BISE Rawalpindi 2020', 'BISE Rawalpindi 2021', 'BISE Rawalpindi 2023'],
  'BISE Peshawar': ['BISE Peshawar 2019', 'BISE Peshawar 2021', 'BISE Peshawar 2024'],
}

export function generateSmartUsername(age, type, gender) {
  const typeKey = String(type || 'scholar').toLowerCase().replace(/\s+/g, '')
  const genderKey = String(gender || 'star').toLowerCase()
  const seed = Math.abs(`${age}-${typeKey}-${genderKey}`.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0))
  const prefix = {
    gaming: 'Quest',
    scifi: 'Nova',
    anime: 'Kira',
    historical: 'Atlas',
  }[typeKey] || 'Vibe'
  const suffix = genderKey === 'female' ? 'Muse' : genderKey === 'male' ? 'Ace' : 'Spark'

  return {
    username: `${prefix}${suffix}${age}${seed % 97}`,
    confidence: 0.94,
    input: { age, type, gender },
  }
}

export function analyzePastPapers(subject, grade, board) {
  const refs = boardYears[board] || ['Board 2019', 'Board 2021', 'Board 2023']
  const topicStem = `${grade} ${subject}`

  return {
    subject,
    grade,
    board,
    recurringQuestions: [
      {
        id: 'rq-1',
        title: `${topicStem}: conceptual derivation and application pattern`,
        difficulty: 'High',
        references: refs,
        insight: 'Appears as a long-form reasoning question with changing numeric values.',
      },
      {
        id: 'rq-2',
        title: `${subject}: diagram, proof, or structured explanation`,
        difficulty: 'Medium',
        references: refs.slice().reverse(),
        insight: 'Usually checks definitions plus one applied scenario.',
      },
      {
        id: 'rq-3',
        title: `${topicStem}: short notes and examiner-favorite distinctions`,
        difficulty: 'Medium-High',
        references: [refs[0], refs[2]],
        insight: 'Strong revision target because it repeats across alternating years.',
      },
    ],
  }
}

export function generateRigorousTest(inputContext) {
  const context = String(inputContext || 'General syllabus').trim()
  const topic = context.length > 80 ? `${context.slice(0, 80)}...` : context

  return {
    title: 'AI Generated Rigorous Test Paper',
    context: topic,
    questions: [
      `Explain the deepest underlying principle in "${topic}" and defend it with one counter-example.`,
      `Design a real-world problem from "${topic}" that requires two different concepts to solve.`,
      `Compare two methods used in this syllabus and identify where each method fails.`,
      `Solve a multi-step conceptual question from "${topic}" and justify every assumption.`,
      `Create a board-style long question with marking scheme hints for "${topic}".`,
    ].map((prompt, index) => ({
      id: `q-${index + 1}`,
      marks: index < 2 ? 8 : 10,
      prompt,
    })),
  }
}

export function processTaskStars(activityLogs) {
  const logs = Array.isArray(activityLogs) ? activityLogs : []
  const completed = logs.filter((item) => item.status === 'completed').length
  const total = Math.max(logs.length, 1)
  const weak = logs.filter((item) => item.quality === 'poor' || item.status === 'missed').length
  const stars = Math.max(1, Math.min(5, Math.round((completed / total) * 5) - (weak > 1 ? 1 : 0)))

  return {
    stars,
    label: stars >= 4 ? 'Strong momentum' : stars >= 3 ? 'Steady with review needed' : 'Needs guided recovery',
    recommendation:
      stars >= 4
        ? 'Keep the same study rhythm and add one challenge task weekly.'
        : 'Prioritize missed work first, then schedule short review sessions after class.',
  }
}

export function generateTutorFeedback(activityLogs, subject = 'Math') {
  const rating = processTaskStars(activityLogs)
  const missed = (activityLogs || []).filter((item) => item.status === 'missed')
  return {
    summary:
      missed.length === 0
        ? `Great consistency in ${subject}; your weekly rhythm is ready for harder practice.`
        : `Great consistency in ${subject} on stronger days, but prompt review is needed for skipped tasks such as ${missed[0].label}.`,
    rating,
  }
}
