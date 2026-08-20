// Speaking Practice API Service with MOCK_AI mode

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api';

// Check if backend is available and has API keys configured
let useMockAI = true;
let csrfToken: string | null = null;

// Test backend availability on load
const checkBackendAvailability = async () => {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
    if (response.ok) {
      // Backend is available, check if we have auth token
      const token = localStorage.getItem('vibelearn_token');
      if (token) {
        useMockAI = false;
        console.log('✅ Backend available, using real API');
      } else {
        console.log('⚠️ Backend available but no auth token, using MOCK_AI');
      }
    } else {
      console.log('⚠️ Backend not available, using MOCK_AI');
    }
  } catch (error) {
    console.log('⚠️ Backend connection failed, using MOCK_AI');
  }
};

// Initialize backend check
checkBackendAvailability();

// Get auth token
const getAuthToken = () => {
  return localStorage.getItem('vibelearn_token');
};

// Get CSRF token
const getCSRFToken = () => {
  return csrfToken;
};

// Update CSRF token from response headers
const updateCSRFToken = (response: Response) => {
  const token = response.headers.get('X-CSRF-Token');
  if (token) {
    csrfToken = token;
  }
};

// Learning History API
export const getUserLearningHistory = async () => {
  if (useMockAI) {
    // Mock learning history
    const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]');
    const totalSessions = history.length;
    const scores = history.map((s: any) => s.scores?.overall_score || 75);
    const averageScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 75;
    
    let difficulty = 'beginner';
    let mode = 'basic';
    
    if (averageScore >= 85) {
      difficulty = 'advanced';
      mode = 'advanced';
    } else if (averageScore >= 70) {
      difficulty = 'intermediate';
      mode = 'intermediate';
    }
    
    return {
      success: true,
      data: {
        id: 'mock-history',
        current_difficulty: difficulty,
        current_mode: mode,
        total_sessions: totalSessions,
        average_score: averageScore,
        best_score: Math.max(...scores, 0),
        sessions_completed: totalSessions,
        total_practice_minutes: totalSessions * 5,
        words_practiced: totalSessions * 50,
        mistakes_corrected: totalSessions * 3
      }
    };
  }
  
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/speaking/learning-history`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch learning history');
  }
  
  updateCSRFToken(response);
  return response.json();
};

export const getRecommendedDifficulty = async () => {
  if (useMockAI) {
    const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]');
    const scores = history.map((s: any) => s.scores?.overall_score || 75);
    const averageScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 75;
    
    let difficulty = 'beginner';
    let mode = 'basic';
    
    if (averageScore >= 85) {
      difficulty = 'advanced';
      mode = 'advanced';
    } else if (averageScore >= 70) {
      difficulty = 'intermediate';
      mode = 'intermediate';
    }
    
    return {
      success: true,
      data: {
        difficulty,
        mode,
        average_score: averageScore,
        total_sessions: history.length,
        reason: history.length === 0 ? 'new_user' : 'based_on_performance'
      }
    };
  }
  
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/speaking/recommended-difficulty`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    throw new Error('Failed to get recommended difficulty');
  }
  
  updateCSRFToken(response);
  return response.json();
};

export const updateLearningHistory = async (sessionId: string, overallScore: number, durationSeconds: number, wordsCount: number) => {
  if (useMockAI) {
    // Mock update - just return success
    return {
      success: true,
      data: {},
      level_up: false
    };
  }
  
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/speaking/learning-history`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-CSRF-Token': getCSRFToken() || ''
    },
    body: JSON.stringify({
      session_id: sessionId,
      overall_score: overallScore,
      duration_seconds: durationSeconds,
      words_count: wordsCount
    })
  });
  
  if (!response.ok) {
    throw new Error('Failed to update learning history');
  }
  
  updateCSRFToken(response);
  return response.json();
};

// MOCK_AI Data
const mockSubjects = {
  English: [
    {
      id: 'subject-1',
      difficulty: 'beginner',
      description: 'Basic English vocabulary and simple sentences for beginners',
      practice_goals: 'Learn basic pronunciation, common words, and simple sentence structures'
    },
    {
      id: 'subject-2',
      difficulty: 'intermediate',
      description: 'Intermediate English conversation and grammar',
      practice_goals: 'Improve fluency, expand vocabulary, and practice complex sentences'
    },
    {
      id: 'subject-3',
      difficulty: 'advanced',
      description: 'Advanced English professional speaking and fluency',
      practice_goals: 'Master professional communication, idioms, and natural expression'
    }
  ],
  Hindi: [
    {
      id: 'subject-4',
      difficulty: 'beginner',
      description: 'Basic Hindi vocabulary and simple sentences',
      practice_goals: 'Learn Hindi pronunciation, common words, and basic grammar'
    },
    {
      id: 'subject-5',
      difficulty: 'intermediate',
      description: 'Intermediate Hindi conversation',
      practice_goals: 'Improve Hindi fluency and conversational skills'
    },
    {
      id: 'subject-6',
      difficulty: 'advanced',
      description: 'Advanced Hindi fluency and expression',
      practice_goals: 'Master advanced Hindi vocabulary and natural expression'
    }
  ],
  Spanish: [
    {
      id: 'subject-7',
      difficulty: 'beginner',
      description: 'Basic Spanish vocabulary and phrases',
      practice_goals: 'Learn Spanish pronunciation and basic conversation'
    },
    {
      id: 'subject-8',
      difficulty: 'intermediate',
      description: 'Intermediate Spanish conversation',
      practice_goals: 'Improve Spanish fluency and grammar'
    },
    {
      id: 'subject-9',
      difficulty: 'advanced',
      description: 'Advanced Spanish fluency',
      practice_goals: 'Master advanced Spanish communication'
    }
  ]
};

const mockContent = {
  English: {
    beginner: {
      basic: {
        title: 'Basic English Practice',
        content: ['I am a student.', 'I like learning new things.', 'I practice speaking every day.', 'Reading helps me improve.', 'I enjoy learning languages.', 'Every day is a new chance.', 'Practice makes us better.', 'Learning is fun.', 'I work hard daily.', 'My progress is good.', 'I never give up.', 'Success takes time.', 'I stay focused.', 'Goals help me grow.', 'I believe in myself.'],
        topic: 'daily life',
        word_count: 25
      },
      intermediate: {
        title: 'Intermediate English Practice',
        content: ['Learning a new language opens many doors.', 'Practice makes perfect in everything we do.', 'Speaking with confidence takes time and effort.', 'Every mistake is a valuable lesson learned.', 'Consistency is key to mastering skills.', 'Patience helps us through difficult times.', 'Progress happens step by step daily.', 'Challenges make us stronger people.', 'Success requires dedication and hard work.', 'Growth comes from pushing boundaries.', 'Knowledge expands through continuous practice.', 'Skills improve with regular effort.', 'Confidence builds through experience.', 'Mistakes guide us toward improvement.', 'Achievement follows persistent effort.'],
        topic: 'learning',
        word_count: 28
      },
      advanced: {
        title: 'Advanced English Practice',
        content: ['Effective communication requires both clarity and confidence.', 'Mastering a language involves understanding its nuances.', 'Cultural context shapes how we express ourselves.', 'Consistent practice leads to natural fluency over time.', 'Professional communication demands precision and eloquence.', 'Advanced vocabulary enhances expression significantly.', 'Complex ideas require sophisticated language structures.', 'Nuanced understanding improves interpersonal relationships.', 'Articulate speech demonstrates intellectual capability.', 'Refined expression commands respect and attention.', 'Language mastery opens global professional opportunities.', 'Cultural literacy enhances cross-cultural communication.', 'Sophisticated discourse requires extensive vocabulary knowledge.', 'Professional success depends on effective communication skills.', 'Language proficiency is a valuable professional asset.'],
        topic: 'communication',
        word_count: 32
      },
      expert: {
        title: 'Expert English Practice',
        content: ['The intersection of linguistics and cognitive science reveals profound insights.', 'Neuroplasticity facilitates language acquisition through immersive experiences.', 'Metalinguistic awareness enhances cross-linguistic transfer capabilities.', 'Sociolinguistic competence requires understanding pragmatic conventions.', 'Discourse analysis reveals underlying power structures in communication.', 'Phonological awareness correlates with orthographic processing abilities.', 'Morphological complexity influences lexical retrieval mechanisms.', 'Syntactic processing involves hierarchical structural representations.', 'Semantic networks activate through distributed neural pathways.', 'Pragmatic competence requires theory of mind development.', 'Bilingual cognition demonstrates enhanced executive function performance.', 'Language contact phenomena result in systematic linguistic changes.', 'Historical linguistics traces language evolution through comparative analysis.', 'Computational linguistics models natural language processing algorithms.', 'Cognitive linguistics examines conceptual metaphorical mappings.'],
        topic: 'academic',
        word_count: 40
      }
    },
    intermediate: {
      basic: {
        title: 'Intermediate English - Basic',
        content: ['The weather is beautiful today.', 'I enjoy walking in the park.', 'My friends and I often meet there.', 'We talk about our day together.', 'The sun shines brightly outside.', 'Birds sing in the trees.', 'Children play on the grass.', 'People walk their dogs happily.', 'The breeze feels very nice.', 'Flowers bloom in the garden.', 'Everyone enjoys the sunshine.', 'The sky is clear and blue.', 'Clouds float gently above.', 'Nature brings us peace.', 'Fresh air feels wonderful.'],
        topic: 'weather',
        word_count: 27
      },
      intermediate: {
        title: 'Intermediate English - Intermediate',
        content: ['Technology has changed how we communicate.', 'Social media connects people globally today.', 'Face-to-face conversation remains important.', 'Digital tools enhance our daily interactions.', 'Video calls bridge distance effectively.', 'Messaging apps keep us connected.', 'Online platforms facilitate collaboration.', 'Virtual meetings replace physical gatherings.', 'Remote work becomes increasingly common.', 'Digital literacy is essential now.', 'Technology shapes modern relationships.', 'Communication evolves with innovation.', 'Digital natives adapt quickly.', 'Technology transforms social dynamics.', 'Connection transcends physical boundaries.'],
        topic: 'technology',
        word_count: 30
      },
      advanced: {
        title: 'Intermediate English - Advanced',
        content: ['Professional development requires continuous learning.', 'Networking events provide valuable opportunities.', 'Meeting like-minded professionals is beneficial.', 'Public speaking skills are essential.', 'Career advancement depends on communication.', 'Professional relationships need careful cultivation.', 'Industry knowledge must be constantly updated.', 'Leadership requires effective interpersonal skills.', 'Professional growth demands strategic planning.', 'Career success involves multiple factors.', 'Networking accelerates professional development.', 'Soft skills complement technical abilities.', 'Professional reputation builds over time.', 'Mentorship facilitates career progression.', 'Continuous learning ensures relevance.'],
        topic: 'professional',
        word_count: 33
      },
      expert: {
        title: 'Intermediate English - Expert',
        content: ['Organizational behavior studies workplace dynamics systematically.', 'Leadership theories examine influence mechanisms extensively.', 'Human resource management optimizes talent acquisition.', 'Strategic management aligns organizational objectives.', 'Corporate governance structures ensure accountability.', 'Business intelligence drives data-driven decisions.', 'Change management facilitates organizational transformation.', 'Performance management systems enhance productivity.', 'Organizational culture shapes employee behavior.', 'Strategic planning requires environmental analysis.', 'Competitive advantage stems from unique capabilities.', 'Innovation management fosters creative solutions.', 'Knowledge management captures organizational wisdom.', 'Supply chain management optimizes logistics.', 'Business ethics guides corporate responsibility.'],
        topic: 'business',
        word_count: 38
      }
    },
    advanced: {
      basic: {
        title: 'Advanced English - Basic',
        content: ['Global challenges require international cooperation.', 'Climate change affects everyone worldwide.', 'Sustainable solutions need collective action.', 'Environmental protection is our responsibility.', 'Pollution threatens our planet daily.', 'Renewable energy offers hope.', 'Conservation preserves natural resources.', 'Biodiversity maintains ecosystem balance.', 'Sustainable practices protect future generations.', 'Environmental awareness is crucial.', 'Green technologies reduce emissions.', 'Climate action requires urgency.', 'Ecosystems need our protection.', 'Nature provides essential services.', 'Environmental stewardship is necessary.'],
        topic: 'global issues',
        word_count: 24
      },
      intermediate: {
        title: 'Advanced English - Intermediate',
        content: ['Economic systems influence social structures.', 'Market dynamics affect employment opportunities.', 'Financial literacy is crucial for success.', 'Investment strategies require careful planning.', 'Economic indicators guide policy decisions.', 'Fiscal policy impacts economic growth.', 'Monetary policy controls inflation rates.', 'Trade agreements shape global commerce.', 'Economic stability depends on diversification.', 'Financial markets reflect investor sentiment.', 'Economic cycles affect business operations.', 'Supply and demand determine prices.', 'Economic theory explains market behaviors.', 'Financial planning ensures security.', 'Economic education empowers individuals.'],
        topic: 'economics',
        word_count: 27
      },
      advanced: {
        title: 'Advanced English - Advanced',
        content: ['Innovation drives progress in every field.', 'Critical thinking enables problem-solving.', 'Adaptability is key in changing environments.', 'Leadership requires vision and empathy.', 'Creativity fuels technological advancement.', 'Research expands human knowledge.', 'Collaboration accelerates innovation.', 'Disruption creates new opportunities.', 'Technology transforms traditional industries.', 'Innovation ecosystems foster development.', 'Entrepreneurship drives economic growth.', 'Intellectual property protects inventions.', 'Research and development investment yields returns.', 'Innovation culture encourages experimentation.', 'Sustainable innovation addresses global challenges.'],
        topic: 'innovation',
        word_count: 35
      },
      expert: {
        title: 'Advanced English - Expert',
        content: ['Quantum mechanics revolutionizes our understanding of reality.', 'Particle physics explores fundamental building blocks.', 'String theory attempts unification of forces.', 'General relativity describes gravitational phenomena.', 'Quantum entanglement demonstrates non-local correlations.', 'Wave-particle duality challenges classical intuition.', 'Heisenberg uncertainty principle limits measurement precision.', 'Schrödinger equation describes quantum evolution.', 'Quantum field theory unifies quantum mechanics.', 'Standard model classifies fundamental particles.', 'Dark matter constitutes most cosmic mass.', 'Dark energy accelerates universal expansion.', 'Quantum computing promises exponential speedup.', 'Quantum cryptography ensures secure communication.', 'Quantum teleportation enables information transfer.'],
        topic: 'physics',
        word_count: 42
      }
    },
    expert: {
      basic: {
        title: 'Expert English - Basic',
        content: ['Neuroscience explores brain function systematically.', 'Cognitive psychology examines mental processes.', 'Behavioral economics studies decision-making.', 'Social psychology investigates group dynamics.', 'Developmental psychology tracks human growth.', 'Clinical psychology treats mental disorders.', 'Educational psychology enhances learning.', 'Industrial psychology optimizes workplace.', 'Forensic psychology aids legal proceedings.', 'Health psychology promotes wellness.', 'Psychological research uses scientific methods.', 'Statistical analysis validates psychological findings.', 'Ethical guidelines protect research participants.', 'Psychological theories explain human behavior.', 'Applied psychology solves real-world problems.'],
        topic: 'psychology',
        word_count: 28
      },
      intermediate: {
        title: 'Expert English - Intermediate',
        content: ['Biochemistry studies chemical processes in organisms.', 'Molecular biology examines cellular mechanisms.', 'Genetics investigates hereditary information.', 'Microbiology studies microscopic organisms.', 'Immunology explores immune system functions.', 'Pharmacology develops therapeutic compounds.', 'Biotechnology applies biological systems.', 'Bioinformatics analyzes biological data.', 'Systems biology integrates biological information.', 'Synthetic biology designs biological systems.', 'Biomedical engineering creates medical devices.', 'Computational biology models biological processes.', 'Structural biology determines molecular structures.', 'Chemical biology interfaces chemistry and biology.', 'Biological research advances medical knowledge.'],
        topic: 'biology',
        word_count: 32
      },
      advanced: {
        title: 'Expert English - Advanced',
        content: ['Philosophy examines fundamental questions systematically.', 'Epistemology investigates knowledge and justification.', 'Metaphysics explores reality and existence.', 'Ethics studies moral principles and values.', 'Logic analyzes reasoning and argumentation.', 'Aesthetics examines beauty and art.', 'Political philosophy examines governance.', 'Social philosophy investigates society.', 'Philosophy of science examines methodology.', 'Phenomenology studies conscious experience.', 'Existentialism examines human existence.', 'Analytic philosophy emphasizes logical analysis.', 'Continental philosophy emphasizes interpretation.', 'Applied philosophy addresses practical issues.', 'Philosophical inquiry develops critical thinking.'],
        topic: 'philosophy',
        word_count: 36
      },
      expert: {
        title: 'Expert English - Expert',
        content: ['Theoretical physics explores fundamental laws.', 'Mathematical physics formalizes physical theories.', 'Computational physics simulates complex systems.', 'Experimental physics tests theoretical predictions.', 'Condensed matter physics studies materials.', 'High-energy physics investigates particles.', 'Astrophysics examines cosmic phenomena.', 'Cosmology studies universe evolution.', 'Quantum gravity unifies fundamental theories.', 'String theory proposes extra dimensions.', 'Loop quantum gravity quantizes spacetime.', 'Holographic principle relates theories.', 'Information theory applies to physics.', 'Complexity theory studies emergence.', 'Physics research expands human understanding.'],
        topic: 'theoretical physics',
        word_count: 45
      }
    }
  }
};

const mockFeedback = {
  pronunciation_score: 86,
  fluency_score: 82,
  confidence_score: 78,
  grammar_score: 90,
  overall_score: 84,
  mispronounced_words: ['learning', 'practice'],
  pronunciation_problems: [
    { word: 'learning', issue: 'needs better pronunciation of "r" sound' },
    { word: 'practice', issue: 'emphasize the "t" sound more clearly' }
  ],
  accent_clarity: 85,
  speaking_speed: 120,
  pause_count: 3,
  hesitation_count: 1,
  sentence_flow: 80,
  voice_stability: 80,
  volume_level: 75,
  grammar_mistakes: [],
  sentence_accuracy: 95,
  naturalness_score: 82,
  expression_score: 80,
  tone_analysis: {
    tone: 'casual',
    emotion: 'neutral'
  },
  strengths: ['Clear pronunciation', 'Good vocabulary', 'Confident speaking'],
  improvements: ['Speaking speed', 'Word endings', 'Confidence'],
  ai_feedback: 'Your pronunciation is improving. Focus more on: TH sound, word endings, speaking speed. Your confidence is growing with each practice session.',
  practice_recommendations: 'Read 10 minutes daily to improve fluency. Practice difficult sounds separately. Record yourself to track progress.'
};

// API Functions
export const speakingApi = {
  // Get available subjects
  async getSubjects() {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
      return { success: true, data: mockSubjects };
    }

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/speaking/subjects`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch subjects');
    }

    return response.json();
  },

  // Generate content
  async generateContent(language: string, difficulty: string, mode: string, topic?: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate AI delay
      const content = mockContent[language as keyof typeof mockContent]?.[difficulty as keyof typeof mockContent[keyof typeof mockContent]]?.[mode as keyof typeof mockContent[keyof typeof mockContent][keyof typeof mockContent[keyof typeof mockContent]]];
      
      if (content) {
        return { success: true, data: content };
      }
      
      // Fallback to default with 15 lines
      return {
        success: true,
        data: {
          title: `${language} Practice`,
          content: Array(15).fill('This is a practice passage for language learning. Read it aloud to improve your speaking skills.'),
          topic: topic || 'general',
          word_count: 20
        }
      };
    }

    const token = getAuthToken();
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/content`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ language, difficulty, mode, topic })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to generate content');
    }

    return response.json();
  },

  // Create session
  async createSession(language: string, difficulty: string, mode: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const sessionId = `mock-session-${Date.now()}`;
      return {
        success: true,
        data: {
          id: sessionId,
          language,
          difficulty,
          mode,
          status: 'in_progress'
        }
      };
    }

    const token = getAuthToken();
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/sessions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ language, difficulty, mode })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to create session');
    }

    return response.json();
  },

  // Get sessions
  async getSessions(limit = 20, offset = 0) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return { success: true, data: [] };
    }

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/speaking/sessions?limit=${limit}&offset=${offset}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch sessions');
    }

    return response.json();
  },

  // Update session
  async updateSession(sessionId: string, updates: any) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return { success: true, message: 'Session updated' };
    }

    const token = getAuthToken();
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/sessions/${sessionId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates)
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to update session');
    }

    return response.json();
  },

  // Analyze audio
  async analyzeAudio(sessionId: string, audioFile: File) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate transcription delay
      return {
        success: true,
        data: {
          id: `mock-result-${Date.now()}`,
          transcription: 'This is a mock transcription of the audio file.',
          audio_file_path: '/mock/path/audio.mp3'
        }
      };
    }

    const token = getAuthToken();
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const formData = new FormData();
    formData.append('audio', audioFile);

    const response = await fetch(`${API_BASE_URL}/speaking/sessions/${sessionId}/analyze`, {
      method: 'POST',
      headers,
      body: formData
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to analyze audio');
    }

    return response.json();
  },

  // Generate feedback
  async generateFeedback(sessionId: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate AI analysis delay
      return { success: true, data: mockFeedback };
    }

    const token = getAuthToken();
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/sessions/${sessionId}/feedback`, {
      method: 'POST',
      headers
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to generate feedback');
    }

    return response.json();
  },

  // Toggle MOCK_AI mode (for testing)
  setMockAI(enabled: boolean) {
    useMockAI = enabled;
    console.log(`MOCK_AI mode: ${enabled ? 'ENABLED' : 'DISABLED'}`);
  },

  // Check current mode
  isMockAI() {
    return useMockAI;
  }
};

// Export for use in components
export default speakingApi;
