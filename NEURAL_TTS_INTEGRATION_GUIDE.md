# Neural TTS Integration Guide for VibeLearn AI Notes Tutor

## Current Implementation

The Notes AI Tutor currently uses an enhanced browser-based Text-to-Speech system with teacher-style narration transformation. While this provides improvements over basic TTS, for the best possible voice quality, integration with a neural TTS provider is recommended.

## Architecture Overview

The system is built with a modular architecture that supports multiple TTS providers:

- **Current Provider**: Enhanced browser speech synthesis (fallback)
- **Supported Providers**: Google Cloud TTS, Amazon Polly, Azure Speech, ElevenLabs
- **Service Location**: `src/services/neuralTTSService.ts`
- **Integration Point**: `src/components/student/notes/NotesLearningPage.tsx`

## Voice Quality Comparison

### Current Browser-Based System
- **Quality**: Moderate (browser-dependent)
- **Naturalness**: Limited
- **Urdu Support**: Variable
- **Cost**: Free
- **Latency**: Low

### Neural TTS Providers
- **Quality**: High (near-human)
- **Naturalness**: Excellent
- **Urdu Support**: Native
- **Cost**: Pay-per-use
- **Latency**: Low-Medium

## Recommended Neural TTS Providers

### 1. Google Cloud Text-to-Speech
**Best for**: Natural voices, extensive language support

**English Female Voices**:
- `en-US-Wavenet-F` (Standard neural)
- `en-US-Standard-F` (High quality)
- `en-US-Neural2-F` (Latest neural)

**Urdu Female Voices**:
- `ur-PK-Wavenet-A` (Neural)
- `ur-PK-Standard-A` (High quality)

**Integration Steps**:
1. Create Google Cloud project
2. Enable Text-to-Speech API
3. Create service account with API key
4. Add API key to environment variables
5. Implement `speakWithGoogleCloud()` method in neuralTTSService.ts

**Cost**: ~$4 per 1 million characters

### 2. Amazon Polly
**Best for**: AWS integration, consistent quality

**English Female Voices**:
- `Joanna` (Neural)
- `Kendra` (Neural)
- `Kimberly` (Standard)

**Urdu Female Voices**:
- `Zeina` (Standard)
- `Hala` (Neural - if available)

**Integration Steps**:
1. Create AWS account
2. Create IAM user with Polly permissions
3. Configure AWS credentials
4. Implement `speakWithAmazonPolly()` method

**Cost**: $4 per 1 million characters (Neural), $4 per 1 million characters (Standard)

### 3. Azure Speech Services
**Best for**: Microsoft ecosystem, advanced features

**English Female Voices**:
- `en-US-JennyNeural` (Neural)
- `en-US-AriaNeural` (Neural)
- `en-US-GuyNeural` (Male alternative)

**Urdu Female Voices**:
- `ur-PK-UzmaNeural` (Neural)
- `ur-PK-GulNeural` (Neural)

**Integration Steps**:
1. Create Azure account
2. Create Speech Service resource
3. Get subscription key and region
4. Implement `speakWithAzureSpeech()` method

**Cost**: $15 per 1 million characters (Neural)

### 4. ElevenLabs
**Best for**: Most natural, emotional range

**English Female Voices**:
- `Rachel` (Very natural)
- `Domi` (Soft, calm)
- `Bella` (Young, energetic)

**Urdu Support**: Limited (check current availability)

**Integration Steps**:
1. Create ElevenLabs account
2. Get API key
3. Implement `speakWithElevenLabs()` method

**Cost**: ~$22 per 1 million characters

## Implementation Guide

### Step 1: Choose Your Provider

Select the provider that best fits your needs:
- **Budget**: Google Cloud or Amazon Polly
- **Quality**: ElevenLabs or Azure Speech
- **Urdu Support**: Azure Speech (best Urdu neural voices)

### Step 2: Set Up Provider Account

Follow the provider-specific setup steps above to get your API credentials.

### Step 3: Add Environment Variables

Add your API credentials to your environment:

```env
# For Google Cloud
GOOGLE_CLOUD_TTS_API_KEY=your_api_key_here

# For Amazon Polly
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1

# For Azure Speech
AZURE_SPEECH_KEY=your_subscription_key
AZURE_SPEECH_REGION=eastus

# For ElevenLabs
ELEVENLABS_API_KEY=your_api_key
```

### Step 4: Implement Provider-Specific Method

Add the provider-specific implementation to `neuralTTSService.ts`:

```typescript
private async speakWithGoogleCloud(text: string, config: NeuralTTSConfig): Promise<void> {
  const apiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY
  const voiceName = config.language === 'en-US' ? 'en-US-Wavenet-F' : 'ur-PK-Wavenet-A'
  
  const response = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: config.language, name: voiceName },
        audioConfig: { 
          audioEncoding: 'MP3',
          speakingRate: config.rate,
          pitch: config.pitch
        }
      })
    }
  )
  
  const data = await response.json()
  const audioContent = data.audioContent
  
  // Play the audio
  this.playAudioBuffer(audioContent)
}
```

### Step 5: Update Configuration

Update the voice configuration in `NotesLearningPage.tsx`:

```typescript
const voiceConfig: NeuralTTSConfig = {
  voice: selectedVoice,
  rate: 0.8,
  pitch: 1.1,
  volume: 1,
  language: language === 'english' ? 'en-US' : 'ur-PK',
  gender: 'female',
  provider: 'google' // Change to your chosen provider
}
```

### Step 6: Test and Validate

Test both English and Urdu voices:
1. Play English content - should sound like natural female teacher
2. Play Urdu content - should have proper Urdu pronunciation
3. Check for natural pauses and emotions
4. Verify teacher-style narration is working

## Current System Features

Even without neural TTS integration, the current system includes:

### Teacher-Style Narration
- Natural language transformation
- Educational phrasing
- Student-friendly explanations
- Motivational summaries

### Enhanced Voice Parameters
- Female voice selection
- Teacher-like pacing (0.8 rate)
- Natural pitch (1.1 for female)
- Automatic pause handling

### Natural Pauses
- After headings (1000ms)
- After definitions (500ms)
- After important points (500ms)
- Between sentences (200ms)

### Language Support
- English with natural phrasing
- Urdu with educational connectors
- Proper technical term handling

## Migration Path

To migrate from browser-based to neural TTS:

1. **Phase 1**: Set up provider account and credentials
2. **Phase 2**: Implement provider-specific method
3. **Phase 3**: Test with sample content
4. **Phase 4**: Update configuration to use neural provider
5. **Phase 5**: Monitor quality and performance
6. **Phase 6**: Keep browser synthesis as fallback

## Troubleshooting

### Voice Sounds Robotic
- Ensure you're using neural voices, not standard ones
- Check rate and pitch settings
- Verify teacher-style narration is being applied

### Urdu Pronunciation Issues
- Use dedicated Urdu neural voices
- Ensure text is properly translated before TTS
- Check for proper Urdu character encoding

### API Errors
- Verify API credentials are correct
- Check API quota and billing
- Ensure network connectivity
- Review error messages in browser console

### Performance Issues
- Consider audio caching for repeated content
- Implement streaming for long content
- Use fallback to browser synthesis if API is slow

## Cost Optimization

To minimize costs:
- Cache frequently used audio
- Use browser synthesis for short content
- Implement audio streaming
- Monitor usage and set limits
- Use provider-specific cost optimization features

## Conclusion

The current enhanced browser-based system provides a significant improvement over basic TTS and includes teacher-style narration. For the best possible voice quality, especially for Urdu, integration with a neural TTS provider like Azure Speech or Google Cloud TTS is recommended.

The modular architecture makes it easy to switch between providers or use multiple providers for different languages or use cases.
