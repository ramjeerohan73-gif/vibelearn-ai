import { chatCompletion } from './openaiService.js';

/**
 * Score the quality of generated notes
 */
export async function scoreNoteQuality(notes, originalContent) {
  const systemPrompt = `You are a quality assessment expert. Evaluate the generated study notes based on multiple criteria.

Score each criterion (0-100):
1. Coverage: How well does it cover the source material?
2. Accuracy: Are the facts and information correct?
3. Readability: Is it easy to understand and well-structured?
4. Exam Readiness: How useful is it for exam preparation?
5. Visual Quality: Does it include helpful visual elements?
6. Compression Efficiency: Is it concise while maintaining completeness?

Also provide:
- Overall quality score (0-100)
- Strengths (array of strings)
- Weaknesses (array of strings)
- Suggestions for improvement (array of strings)

Return a JSON response with:
{
  "coverage_score": number,
  "accuracy_score": number,
  "readability_score": number,
  "exam_readiness_score": number,
  "visual_quality_score": number,
  "compression_efficiency_score": number,
  "quality_score": number,
  "strengths": array of strings,
  "weaknesses": array of strings,
  "suggestions": array of strings
}`;

  const userPrompt = `Original Content (first 2000 characters):\n${originalContent.substring(0, 2000)}\n\nGenerated Notes:\n${JSON.stringify(notes)}`;

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Quality scoring error:', error);
    throw new Error('Failed to score note quality');
  }
}

/**
 * Check for hallucinations in generated content
 */
export async function checkHallucinations(generatedContent, originalContent) {
  const systemPrompt = `You are a fact-checking expert. Verify that all statements in the generated content are grounded in the original material.

Check for:
- Invented facts not in source
- Fake formulas
- Fake definitions
- Hallucinated examples
- Information not supported by source material

Return a JSON response with:
{
  "has_hallucinations": boolean,
  "hallucinated_items": array of {statement, reason},
  "confidence": number (0-100),
  "grounded_percentage": number (0-100)
}`;

  const userPrompt = `Original Content:\n${originalContent.substring(0, 3000)}\n\nGenerated Content:\n${generatedContent.substring(0, 3000)}`;

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.2 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Hallucination check error:', error);
    throw new Error('Failed to check for hallucinations');
  }
}

/**
 * Determine if notes need regeneration based on quality score
 */
export function needsRegeneration(qualityScore) {
  return qualityScore < 90;
}

/**
 * Generate regeneration suggestions
 */
export async function generateRegenerationSuggestions(qualityAssessment) {
  const systemPrompt = `You are an improvement expert. Based on the quality assessment, suggest specific improvements.

Return a JSON response with:
{
  "priority_improvements": array of strings,
  "suggested_changes": array of {area, suggestion},
  "focus_areas": array of strings
}`;

  const userPrompt = `Quality Assessment:\n${JSON.stringify(qualityAssessment)}`;

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.5 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Regeneration suggestions error:', error);
    throw new Error('Failed to generate regeneration suggestions');
  }
}
