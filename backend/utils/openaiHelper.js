import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });
dotenv.config({ path: path.join(__dirname, "../../.env") });

// Lazy initialization of OpenAI client to avoid crash on missing API key
let openai = null;

function getOpenAIClient() {
  if (!openai) {
    if (!process.env.OPENROUTER_API_KEY) {
      throw new Error('OPENROUTER_API_KEY environment variable is missing or empty. Please set it to use AI features.');
    }
    openai = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: process.env.OPENROUTER_BASE_URL,
      timeout: 60000
    });
  }
  return openai;
}

// Configuration
const MAX_RETRIES = parseInt(process.env.OPENROUTER_MAX_RETRIES || '3');
const RETRY_DELAY = parseInt(process.env.OPENROUTER_RETRY_DELAY || '1000'); // 1 second
const MAX_TOKENS_PER_REQUEST = parseInt(process.env.OPENROUTER_MAX_TOKENS || '2000');
const DAILY_COST_LIMIT = parseFloat(process.env.OPENROUTER_DAILY_COST_LIMIT || '10.00'); // $10 per day
const HOURLY_REQUEST_LIMIT = parseInt(process.env.OPENROUTER_HOURLY_REQUEST_LIMIT || '100');

// Cost tracking (in production, use Redis or database)
let dailyCost = 0;
let hourlyRequestCount = 0;
let lastHourReset = Date.now();
let lastDayReset = Date.now();

/**
 * Reset counters based on time
 */
function resetCounters() {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  const oneDay = 24 * 60 * 60 * 1000;

  if (now - lastHourReset > oneHour) {
    hourlyRequestCount = 0;
    lastHourReset = now;
  }

  if (now - lastDayReset > oneDay) {
    dailyCost = 0;
    lastDayReset = now;
  }
}

/**
 * Check if we're within limits
 */
function checkLimits() {
  resetCounters();

  if (dailyCost >= DAILY_COST_LIMIT) {
    throw new Error('Daily cost limit reached');
  }

  if (hourlyRequestCount >= HOURLY_REQUEST_LIMIT) {
    throw new Error('Hourly request limit reached');
  }

  hourlyRequestCount++;
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry wrapper for OpenAI API calls
 */
async function withRetry(fn, context) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      checkLimits();
      const result = await fn();
      return result;
    } catch (error) {
      lastError = error;

      // Don't retry on certain errors
      if (error.status === 401) {
        throw new Error('OpenRouter API key is invalid or expired. Please check OPENROUTER_API_KEY.');
      }
      if (error.status === 429) {
        // Rate limited, wait longer
        const delay = RETRY_DELAY * attempt * 2;
        console.warn(`Rate limited on ${context}, waiting ${delay}ms...`);
        await sleep(delay);
        continue;
      }
      if (error.status === 400) {
        throw new Error(`Bad request to DeepSeek API: ${error.message}`);
      }
      if (error.status === 404) {
        throw new Error(`DeepSeek model not found. Check OPENROUTER_MODEL configuration.`);
      }
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        console.warn(`Timeout on ${context}, attempt ${attempt}/${MAX_RETRIES}`);
        if (attempt < MAX_RETRIES) {
          const delay = RETRY_DELAY * attempt;
          await sleep(delay);
          continue;
        }
        throw new Error(`DeepSeek API timeout after ${MAX_RETRIES} attempts`);
      }
      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new Error('Network error: Cannot reach DeepSeek API. Check your internet connection.');
      }

      // Retry on other errors
      if (attempt < MAX_RETRIES) {
        const delay = RETRY_DELAY * attempt;
        console.warn(`Attempt ${attempt} failed for ${context}, retrying in ${delay}ms...`, error.message);
        await sleep(delay);
      }
    }
  }

  throw new Error(`${context} failed after ${MAX_RETRIES} attempts: ${lastError?.message}`);
}

/**
 * Generate chat completion with retry and cost tracking
 */
export async function generateChatCompletion(params) {
  // Enforce token limits
  if (params.max_tokens && params.max_tokens > MAX_TOKENS_PER_REQUEST) {
    params.max_tokens = MAX_TOKENS_PER_REQUEST;
  }

  const result = await withRetry(async () => {
    const client = getOpenAIClient();
    const completion = await client.chat.completions.create(params);

    // Estimate cost (DeepSeek is much cheaper than GPT-4)
    // DeepSeek pricing: ~$0.14/1M input tokens, ~$0.28/1M output tokens
    const inputTokens = completion.usage?.prompt_tokens || 0;
    const outputTokens = completion.usage?.completion_tokens || 0;
    const estimatedCost = (inputTokens * 0.14 / 1000000) + (outputTokens * 0.28 / 1000000);

    dailyCost += estimatedCost;
    console.log(`DeepSeek API call: ${inputTokens} input tokens, ${outputTokens} output tokens, estimated cost: $${estimatedCost.toFixed(6)}`);

    return completion;
  }, 'DeepSeek chat completion');

  return result;
}

/**
 * Transcribe audio with retry and cost tracking
 * Note: DeepSeek/OpenRouter may not support Whisper, this may fail
 */
export async function transcribeAudio(params) {
  try {
    const result = await withRetry(async () => {
      const client = getOpenAIClient();
      const transcription = await client.audio.transcriptions.create(params);

      // Estimate cost (Whisper: $0.006/minute)
      const estimatedCost = 0.006; // Per minute
      dailyCost += estimatedCost;
      console.log(`Audio transcription, estimated cost: $${estimatedCost.toFixed(4)}`);

      return transcription;
    }, 'audio transcription');

    return result;
  } catch (error) {
    console.error('Audio transcription failed:', error.message);
    throw new Error('Audio transcription not available with current AI provider. DeepSeek/OpenRouter does not support Whisper API.');
  }
}

/**
 * Get current usage statistics
 */
export function getUsageStats() {
  resetCounters();
  return {
    dailyCost: dailyCost.toFixed(2),
    dailyCostLimit: DAILY_COST_LIMIT.toFixed(2),
    hourlyRequestCount,
    hourlyRequestLimit: HOURLY_REQUEST_LIMIT,
    costRemaining: Math.max(0, DAILY_COST_LIMIT - dailyCost).toFixed(2)
  };
}

/**
 * Check if service is available
 */
export function isServiceAvailable() {
  resetCounters();
  return dailyCost < DAILY_COST_LIMIT && hourlyRequestCount < HOURLY_REQUEST_LIMIT;
}

export default {
  generateChatCompletion,
  transcribeAudio,
  getUsageStats,
  isServiceAvailable
};
