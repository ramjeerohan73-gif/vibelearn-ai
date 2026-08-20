# AI Provider Switching Guide

## Overview

The VibeLearn AI Note Generator supports multiple AI providers, allowing you to switch between different AI services based on your needs, budget, or availability. This guide explains how to configure and switch between AI providers.

## Supported Providers

### 1. OpenAI (GPT-4)
- **Best for**: High-quality note generation, complex content analysis
- **Models**: gpt-4-turbo-preview, gpt-3.5-turbo
- **Cost**: Higher, but excellent quality
- **Speed**: Fast
- **Features**: Full feature support

### 2. Google Gemini
- **Best for**: Cost-effective alternative, good quality
- **Models**: gemini-pro, gemini-pro-vision
- **Cost**: Lower than OpenAI
- **Speed**: Fast
- **Features**: Growing feature support

### 3. Anthropic Claude
- **Best for**: Safety-focused, long-context processing
- **Models**: claude-3-opus-20240229, claude-3-sonnet-20240229
- **Cost**: Competitive
- **Speed**: Fast
- **Features**: Strong safety features

### 4. Mock Provider
- **Best for**: Testing, development, cost-free
- **Models**: N/A (simulated responses)
- **Cost**: Free
- **Speed**: Instant
- **Features**: Basic simulation for testing

## Configuration

### Environment Variables

Add the following to your `.env` file:

```bash
# AI Provider Selection
AI_PROVIDER=mock  # Options: openai, gemini, claude, mock

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_BASE_URL=https://api.openai.com/v1

# Google Gemini Configuration
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-pro

# Anthropic Claude Configuration
CLAUDE_API_KEY=your-claude-api-key-here
CLAUDE_MODEL=claude-3-opus-20240229
```

### Provider Selection Priority

The system follows this priority:
1. Configured provider from `AI_PROVIDER` environment variable
2. Falls back to Mock provider if selected provider is not configured
3. Falls back to Mock provider if selected provider fails health check

## Switching Providers

### Method 1: Environment Variable (Recommended)

Change the `AI_PROVIDER` environment variable in your `.env` file:

```bash
# Switch to OpenAI
AI_PROVIDER=openai

# Switch to Gemini
AI_PROVIDER=gemini

# Switch to Claude
AI_PROVIDER=claude

# Switch to Mock (for testing)
AI_PROVIDER=mock
```

**Restart the server** after changing the environment variable.

### Method 2: API Endpoint

Use the provider switching API endpoint:

```bash
POST /api/note-generator/ai/providers/switch
Content-Type: application/json
Authorization: Bearer <token>

{
  "provider": "openai"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "previousProvider": "mock",
    "currentProvider": "openai",
    "message": "Provider switched successfully"
  }
}
```

### Method 3: Programmatic Switching

Use the AI Manager in your code:

```javascript
import { aiManager } from './note_generator/ai/aiManager.js';

// Switch to OpenAI
aiManager.switchProvider('openai');

// Switch to Gemini
aiManager.switchProvider('gemini');

// Switch to Claude
aiManager.switchProvider('claude');

// Switch to Mock
aiManager.switchProvider('mock');
```

## Provider Health Checks

### Check Current Provider Status

```bash
GET /api/note-generator/ai/providers
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentProvider": "openai",
    "availableProviders": [
      {
        "name": "openai",
        "configured": true,
        "healthy": true
      },
      {
        "name": "gemini",
        "configured": false,
        "healthy": false
      },
      {
        "name": "claude",
        "configured": false,
        "healthy": false
      },
      {
        "name": "mock",
        "configured": true,
        "healthy": true
      }
    ]
  }
}
```

### Programmatic Health Check

```javascript
import { aiManager } from './note_generator/ai/aiManager.js';

const health = await aiManager.healthCheck();
console.log(health);
// Output: { provider: 'openai', healthy: true, ... }
```

## Provider-Specific Features

### OpenAI
- ✅ Full feature support
- ✅ All note modes (summary, exam, revision, detailed, crash)
- ✅ Visual learning elements
- ✅ Knowledge graph generation
- ✅ Hallucination detection
- ✅ Quality scoring

### Gemini
- ✅ Most features supported
- ✅ All note modes
- ✅ Visual learning elements
- ⚠️ Knowledge graph generation (limited)
- ⚠️ Hallucination detection (limited)
- ✅ Quality scoring

### Claude
- ✅ Full feature support
- ✅ All note modes
- ✅ Visual learning elements
- ✅ Knowledge graph generation
- ✅ Hallucination detection
- ✅ Quality scoring
- ✅ Enhanced safety features

### Mock
- ✅ Basic simulation
- ✅ All note modes (simulated)
- ✅ Visual learning elements (simulated)
- ✅ Knowledge graph generation (simulated)
- ✅ Hallucination detection (simulated)
- ✅ Quality scoring (simulated)

## Best Practices

### 1. Development Environment
Use the Mock provider for development and testing:
```bash
AI_PROVIDER=mock
```

### 2. Staging Environment
Use a cost-effective provider like Gemini for staging:
```bash
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Production Environment
Use OpenAI or Claude for production based on your needs:
```bash
# For maximum quality
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key

# For safety-focused applications
AI_PROVIDER=claude
CLAUDE_API_KEY=your-claude-api-key
```

### 4. Fallback Strategy
Configure multiple providers for automatic fallback:
```bash
# Primary provider
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key

# Fallback providers (configured but not active)
GEMINI_API_KEY=your-gemini-api-key
CLAUDE_API_KEY=your-claude-api-key
```

The system will automatically fall back to Mock if the primary provider fails.

## Cost Optimization

### Cost Comparison (per 1K tokens)

| Provider | Input | Output | Note Generation (avg) |
|----------|-------|--------|----------------------|
| OpenAI GPT-4 | $0.03 | $0.06 | ~$0.50 per note |
| Gemini Pro | $0.00025 | $0.0005 | ~$0.01 per note |
| Claude Opus | $0.015 | $0.075 | ~$0.45 per note |
| Mock | $0 | $0 | $0 |

### Cost-Saving Tips

1. **Use Mock for Testing**: Always use Mock provider in development
2. **Use Gemini for Staging**: Save costs in staging environment
3. **Cache Responses**: Enable Redis caching to reduce API calls
4. **Optimize Page Count**: Use fewer pages when possible
5. **Batch Processing**: Process multiple files in queue jobs

## Troubleshooting

### Provider Not Configured

**Error**: `Provider "openai" not configured, falling back to mock`

**Solution**: Add the API key for the provider:
```bash
OPENAI_API_KEY=your-actual-api-key-here
```

### Provider Health Check Failed

**Error**: `Provider health check failed, falling back to mock`

**Solution**: 
1. Check your API key is valid
2. Verify you have sufficient credits/quota
3. Check the provider's service status
4. Verify network connectivity

### Rate Limiting

**Error**: `Rate limit exceeded for provider`

**Solution**:
1. Enable caching to reduce API calls
2. Implement request queuing
3. Upgrade your provider plan
4. Switch to a different provider temporarily

### Slow Response Times

**Solution**:
1. Check your network connection
2. Use a faster provider (Gemini is often faster)
3. Reduce content complexity
4. Enable caching

## Monitoring

### Track Provider Usage

```javascript
import { aiManager } from './note_generator/ai/aiManager.js';

// Get current provider
const currentProvider = aiManager.getProviderName();
console.log(`Current provider: ${currentProvider}`);

// Get all available providers
const providers = aiManager.getAvailableProviders();
console.log(providers);
```

### Monitor API Costs

Use the provider's dashboard to monitor:
- Token usage
- API costs
- Rate limits
- Error rates

## Security

### API Key Security

1. **Never commit API keys** to version control
2. **Use environment variables** for all API keys
3. **Rotate API keys** regularly
4. **Use separate keys** for development and production
5. **Monitor key usage** for unusual activity

### Provider-Specific Security

- **OpenAI**: Enable IP restrictions in dashboard
- **Gemini**: Use service account for production
- **Claude**: Enable content filtering
- **Mock**: No security concerns

## Migration Guide

### Migrating from Mock to OpenAI

1. Get OpenAI API key from https://platform.openai.com/api-keys
2. Add to `.env`:
   ```bash
   AI_PROVIDER=openai
   OPENAI_API_KEY=your-openai-api-key
   ```
3. Restart server
4. Test with a small file first
5. Monitor costs and quality

### Migrating from OpenAI to Gemini

1. Get Gemini API key from https://makersuite.google.com/app/apikey
2. Add to `.env`:
   ```bash
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your-gemini-api-key
   ```
3. Restart server
4. Test feature compatibility
5. Monitor cost savings

## Support

For provider-specific issues:
- **OpenAI**: https://platform.openai.com/docs
- **Gemini**: https://ai.google.dev/docs
- **Claude**: https://docs.anthropic.com
- **Mock**: No external support needed

For system-level issues, check the system logs and health endpoints.
