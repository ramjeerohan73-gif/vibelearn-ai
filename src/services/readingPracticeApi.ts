// Reading Practice API Service

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api';

// Check if backend is available and has API keys configured
let useMockAI = false;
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
        console.log('✅ Backend available, using real API for Reading Practice');
      } else {
        console.log('⚠️ Backend available but no auth token, using MOCK_AI for Reading Practice');
      }
    } else {
      console.log('⚠️ Backend not available, using MOCK_AI for Reading Practice');
    }
  } catch (error) {
    console.log('⚠️ Backend connection failed, using MOCK_AI for Reading Practice');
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

// MOCK_AI Data for Reading Practice
const mockReadingContent = {
  English: {
    basic: {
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

// Reading Practice API Functions
export const readingPracticeApi = {
  // Create a reading practice session
  async createSession(language: string, difficulty: string, mode: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const sessionId = `mock-reading-session-${Date.now()}`;
      return {
        success: true,
        data: {
          id: sessionId,
          language,
          difficulty,
          mode,
          total_lines: 15,
          current_line: 0,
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
    
    const response = await fetch(`${API_BASE_URL}/reading-practice/sessions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ language, difficulty, mode })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to create reading practice session');
    }

    return response.json();
  },

  // Generate reading content
  async generateContent(language: string, difficulty: string, mode: string, topic?: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate AI delay
      const content = mockReadingContent[language as keyof typeof mockReadingContent]?.[difficulty as keyof typeof mockReadingContent[keyof typeof mockReadingContent]]?.[mode as keyof typeof mockReadingContent[keyof typeof mockReadingContent][keyof typeof mockReadingContent[keyof typeof mockReadingContent]]];
      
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
    
    const response = await fetch(`${API_BASE_URL}/reading-practice/content`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ language, difficulty, mode, topic })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to generate reading content');
    }

    return response.json();
  },

  // Toggle MOCK_AI mode (for testing)
  setMockAI(enabled: boolean) {
    useMockAI = enabled;
    console.log(`Reading Practice MOCK_AI mode: ${enabled ? 'ENABLED' : 'DISABLED'}`);
  },

  // Check current mode
  isMockAI() {
    return useMockAI;
  }
};

// Export for use in components
export default readingPracticeApi;
