// Speaking Practice API Service V2 - Premium AI Speaking Coach

import { getAuth } from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api';

// Check if backend is available and has API keys configured
let useMockAI = false;
let csrfToken: string | null = null;

// Test backend availability on load
const checkBackendAvailability = async () => {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
    if (response.ok) {
      // Backend is available, check if we have Firebase user
      if (firebaseAuth?.currentUser) {
        useMockAI = false;
      } else {
        useMockAI = true;
      }
    } else {
      useMockAI = true;
    }
  } catch (error) {
    useMockAI = true;
  }
};

// Initialize backend check
checkBackendAvailability();

// Get Firebase ID token with automatic refresh
const getAuthToken = async (): Promise<string | null> => {
  if (!firebaseAuth?.currentUser) {
    return null;
  }

  try {
    // Get token, let Firebase handle refresh automatically when needed
    // Firebase SDK automatically refreshes tokens when they expire (typically 1 hour)
    const token = await firebaseAuth.currentUser.getIdToken(false);
    return token;
  } catch (error) {
    // If token fetch fails, try forcing a refresh as fallback
    try {
      const token = await firebaseAuth.currentUser.getIdToken(true);
      return token;
    } catch (retryError) {
      return null;
    }
  }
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

// API Functions
export const speakingApiV2 = {
  // Get user's speaking profile
  async getProfile() {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]');
      const scores = history.map((s: any) => s.scores?.overall_score || 75);
      const averageScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 75;
      
      let level = 'beginner';
      if (averageScore >= 85) {
        level = 'advanced';
      } else if (averageScore >= 70) {
        level = 'intermediate';
      }
      
      return {
        success: true,
        data: {
          id: 'mock-profile',
          user_id: 'mock-user',
          language: 'English',
          current_level: level,
          total_sessions: history.length,
          average_score: averageScore,
          best_score: Math.max(...scores, 0),
          total_practice_minutes: history.length * 5,
          total_words_practiced: history.length * 50
        }
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/speaking/v2/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    updateCSRFToken(response);
    return response.json();
  },

  // Get level recommendation
  async getLevelRecommendation() {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const history = JSON.parse(localStorage.getItem('vibelearn_speaking_sessions') ?? '[]');
      const scores = history.map((s: any) => s.scores?.overall_score || 75);
      const averageScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 75;
      
      let level = 'beginner';
      if (averageScore >= 85) {
        level = 'advanced';
      } else if (averageScore >= 70) {
        level = 'intermediate';
      }
      
      return {
        success: true,
        data: {
          level,
          language: 'English',
          total_sessions: history.length,
          average_score: averageScore,
          recommended_difficulty: level,
          reason: history.length === 0 ? 'new_user' : 'based_on_performance'
        }
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/speaking/v2/level-recommendation`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get level recommendation');
    }

    updateCSRFToken(response);
    return response.json();
  },

  // Start a new session
  async startSession(language: string, difficulty = 'basic', mode = 'basic', topic?: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const sessionId = `mock-session-${Date.now()}`;
      
      // Mock content based on language
      const mockContent = {
        English: {
          title: 'Daily Morning Routine',
          topic: topic || 'daily life',
          content: 'I wake up early every morning. The sun shines through my window. I brush my teeth and wash my face. Breakfast is the most important meal of the day. I eat cereal with milk and drink orange juice. Then I get dressed for school. My backpack is ready with all my books. I say goodbye to my family and leave the house. The walk to school is pleasant. I meet my friends along the way. We talk about our day ahead. School starts at eight o\'clock. I learn many new things every day. My favorite subject is English. Reading books helps me improve. Writing is also very important. I practice speaking with my classmates. The teacher helps us learn better. After school, I go home. I do my homework before dinner. Dinner time is with my family. We share stories about our day. Then I prepare for bed. I read a book before sleeping. Good sleep is important for health. I feel ready for tomorrow.',
          word_count: 145,
          sentence_count: 24,
          estimated_reading_time: 60,
          pages: ['I wake up early every morning. The sun shines through my window. I brush my teeth and wash my face. Breakfast is the most important meal of the day. I eat cereal with milk and drink orange juice. Then I get dressed for school. My backpack is ready with all my books. I say goodbye to my family and leave the house. The walk to school is pleasant. I meet my friends along the way. We talk about our day ahead. School starts at eight o\'clock. I learn many new things every day. My favorite subject is English. Reading books helps me improve. Writing is also very important. I practice speaking with my classmates. The teacher helps us learn better. After school, I go home. I do my homework before dinner. Dinner time is with my family. We share stories about our day. Then I prepare for bed. I read a book before sleeping. Good sleep is important for health. I feel ready for tomorrow.'],
          total_pages: 1,
          page_number: 1
        },
        Hindi: {
          title: 'मेरा परिवार',
          topic: topic || 'family',
          content: 'मेरे परिवार में चार सदस्य हैं। मेरे पिताजी एक डॉक्टर हैं। मेरी मां एक शिक्षक हैं। मेरी एक बहन है जो स्कूल में पढ़ती है। हम सभी मिलकर खुश रहते हैं। हमारा घर बहुत सुंदर है। मैं अपने परिवार से बहुत प्यार करता हूं।',
          word_count: 65,
          sentence_count: 14,
          estimated_reading_time: 45,
          pages: ['मेरे परिवार में चार सदस्य हैं। मेरे पिताजी एक डॉक्टर हैं। मेरी मां एक शिक्षक हैं। मेरी एक बहन है जो स्कूल में पढ़ती है। हम सभी मिलकर खुश रहते हैं। हमारा घर बहुत सुंदर है। मैं अपने परिवार से बहुत प्यार करता हूं।'],
          total_pages: 1,
          page_number: 1
        },
        Spanish: {
          title: 'Mi Familia',
          topic: topic || 'family',
          content: 'Mi familia es grande y amorosa. Tengo cuatro hermanos y dos padres. Vivimos en una casa bonita cerca del parque. Mi madre cocina comida deliciosa todos los días. Mi padre trabaja en una oficina importante. Mis hermanos van a la misma escuela que yo. Nos gusta jugar fútbol juntos los fines de semana. La abuela vive con nosotros también. Ella cuenta historias interesantes por las noches. Celebramos todos los cumpleaños juntos. Mi familia es muy feliz.',
          word_count: 75,
          sentence_count: 10,
          estimated_reading_time: 50,
          pages: ['Mi familia es grande y amorosa. Tengo cuatro hermanos y dos padres. Vivimos en una casa bonita cerca del parque. Mi madre cocina comida deliciosa todos los días. Mi padre trabaja en una oficina importante. Mis hermanos van a la misma escuela que yo. Nos gusta jugar fútbol juntos los fines de semana. La abuela vive con nosotros también. Ella cuenta historias interesantes por las noches. Celebramos todos los cumpleaños juntos. Mi familia es muy feliz.'],
          total_pages: 1,
          page_number: 1
        }
      };

      const content = mockContent[language as keyof typeof mockContent] || mockContent.English;

      return {
        success: true,
        data: {
          session: {
            id: sessionId,
            user_id: 'mock-user',
            profile_id: 'mock-profile',
            language,
            level: 'beginner',
            total_pages: 1,
            current_page: 1,
            pages_completed: 0,
            status: 'in_progress'
          },
          content: content,
          profile: {
            level: 'beginner',
            language
          }
        }
      };
    }

    if (!getCSRFToken()) {
      await this.getProfile().catch((error) => {
        console.warn('[SpeakingPractice API] Could not prefetch CSRF token', error);
      });
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/start`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ language, difficulty, mode, topic })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || `Failed to start session (${response.status})`);
    }

    return response.json();
  },

  // Navigate to next page
  async nextPage(sessionId: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return {
        success: true,
        data: {
          current_page: 2,
          total_pages: 3,
          progress: 67
        }
      };
    }

    if (!getCSRFToken()) {
      await this.getProfile().catch((error) => {
        console.warn('[SpeakingPractice API] Could not prefetch CSRF token before analysis', error);
      });
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/${sessionId}/next-page`, {
      method: 'POST',
      headers
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to navigate to next page');
    }

    return response.json();
  },

  // Navigate to previous page
  async previousPage(sessionId: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 200));
      return {
        success: true,
        data: {
          current_page: 1,
          total_pages: 3,
          progress: 33
        }
      };
    }

    if (!getCSRFToken()) {
      await this.getProfile().catch((error) => {
        console.warn('[SpeakingPractice API] Could not prefetch CSRF token before analysis', error);
      });
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/${sessionId}/previous-page`, {
      method: 'POST',
      headers
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to navigate to previous page');
    }

    return response.json();
  },

  // Upload and analyze audio
  async uploadAndAnalyze(sessionId: string, audioFile: File, expectedText = '', transcript = '') {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return {
        success: true,
        data: {
          transcription: 'This is a mock transcription of the audio file.',
          analysis: {
            pronunciation_score: 86,
            fluency_score: 82,
            confidence_score: 78,
            grammar_score: 90,
            vocabulary_score: 85,
            overall_score: 84,
            mispronounced_words: ['comfortable', 'opportunity'],
            pronunciation_problems: [
              { word: 'comfortable', issue: 'needs better pronunciation of "t" sound' },
              { word: 'opportunity', issue: 'emphasize the "p" sound more clearly' }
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
            vocabulary_diversity: 78,
            advanced_words_used: ['however', 'furthermore'],
            strengths: ['Clear pronunciation', 'Good vocabulary', 'Confident speaking'],
            improvements: ['Speaking speed', 'Word endings', 'Confidence'],
            ai_feedback: 'Your pronunciation is improving. Focus more on: TH sound, word endings, speaking speed. Your confidence is growing with each practice session.',
            practice_recommendations: 'Read 10 minutes daily to improve fluency. Practice difficult sounds separately. Record yourself to track progress.'
          },
          result_id: `mock-result-${Date.now()}`
        }
      };
    }

    if (!getCSRFToken()) {
      await this.getProfile().catch((error) => {
        console.warn('[SpeakingPractice API] Could not prefetch CSRF token before analysis', error);
      });
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('expectedText', expectedText);
    formData.append('transcript', transcript);

    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/${sessionId}/analyze`, {
      method: 'POST',
      headers,
      body: formData
    });

    updateCSRFToken(response);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || `Failed to upload and analyze audio (${response.status})`);
    }

    return response.json();
  },

  // End session
  async endSession(sessionId: string, overallScore: number, durationSeconds: number, wordsCount: number) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        data: {
          session_completed: true,
          profile: {
            current_level: overallScore >= 85 ? 'advanced' : overallScore >= 70 ? 'intermediate' : 'beginner'
          },
          level_up: overallScore >= 85
        }
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const csrf = getCSRFToken();
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    
    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/${sessionId}/end`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        overallScore,
        durationSeconds,
        wordsCount
      })
    });

    updateCSRFToken(response);

    if (!response.ok) {
      throw new Error('Failed to end session');
    }

    return response.json();
  },

  // Get history
  async getHistory(limit = 20, offset = 0) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        success: true,
        data: []
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const response = await fetch(`${API_BASE_URL}/speaking/v2/history?limit=${limit}&offset=${offset}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch history');
    }

    updateCSRFToken(response);
    return response.json();
  },

  // Get session details
  async getSessionDetails(sessionId: string) {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        success: true,
        data: {
          session: {},
          results: [],
          page_progress: []
        }
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const response = await fetch(`${API_BASE_URL}/speaking/v2/session/${sessionId}/details`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch session details');
    }

    updateCSRFToken(response);
    return response.json();
  },

  // Get progress
  async getProgress() {
    if (useMockAI) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        success: true,
        data: {
          today_minutes: 15,
          week_sessions: 3,
          current_streak: 5,
          daily_goal_minutes: 15,
          weekly_goal_sessions: 5
        }
      };
    }

    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    const response = await fetch(`${API_BASE_URL}/speaking/v2/progress`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch progress');
    }

    updateCSRFToken(response);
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
export default speakingApiV2;
