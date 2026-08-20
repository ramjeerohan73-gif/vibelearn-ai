import { aiManager } from './aiManager.js';

/**
 * Hallucination Protection System - Prevents AI from generating fake information
 */
export class HallucinationGuard {
  constructor() {
    this.confidenceThreshold = 0.85;
    this.groundedThreshold = 0.90;
  }

  /**
   * Check if generated content is grounded in source material
   */
  async checkGrounding(generatedContent, originalContent) {
    try {
      const result = await aiManager.checkHallucinations(generatedContent, originalContent);
      return result;
    } catch (error) {
      console.error('AI hallucination check failed, using fallback:', error);
      return this.checkGroundingLocally(generatedContent, originalContent);
    }
  }

  /**
   * Local grounding check fallback
   */
  checkGroundingLocally(generatedContent, originalContent) {
    const generatedSentences = this.splitIntoSentences(generatedContent);
    const originalSentences = this.splitIntoSentences(originalContent);
    
    let groundedCount = 0;
    const hallucinatedItems = [];

    generatedSentences.forEach(sentence => {
      const isGrounded = this.isSentenceGrounded(sentence, originalSentences);
      if (isGrounded) {
        groundedCount++;
      } else {
        hallucinatedItems.push({
          statement: sentence,
          reason: 'No matching content found in source material'
        });
      }
    });

    const groundedPercentage = (groundedCount / generatedSentences.length) * 100;
    const hasHallucinations = hallucinatedItems.length > 0;

    return {
      has_hallucinations: hasHallucinations,
      hallucinated_items: hallucinatedItems.slice(0, 10), // Limit to first 10
      confidence: Math.round(groundedPercentage),
      grounded_percentage: Math.round(groundedPercentage)
    };
  }

  /**
   * Split text into sentences
   */
  splitIntoSentences(text) {
    return text
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 10); // Filter out very short fragments
  }

  /**
   * Check if a sentence is grounded in source material
   */
  isSentenceGrounded(sentence, sourceSentences) {
    const words = sentence.toLowerCase().split(/\s+/);
    const contentWords = words.filter(w => w.length > 3); // Filter out short words

    if (contentWords.length === 0) return true;

    let matchCount = 0;
    sourceSentences.forEach(sourceSentence => {
      const lowerSource = sourceSentence.toLowerCase();
      contentWords.forEach(word => {
        if (lowerSource.includes(word)) {
          matchCount++;
        }
      });
    });

    const matchPercentage = matchCount / contentWords.length;
    return matchPercentage >= 0.3; // At least 30% of words should match
  }

  /**
   * Check for fake formulas
   */
  detectFakeFormulas(generatedContent, originalContent) {
    const generatedFormulas = this.extractFormulas(generatedContent);
    const originalFormulas = this.extractFormulas(originalContent);
    
    const fakeFormulas = [];

    generatedFormulas.forEach(formula => {
      const isReal = originalFormulas.some(original => 
        this.formulasMatch(formula, original)
      );
      
      if (!isReal) {
        fakeFormulas.push({
          formula: formula,
          reason: 'Formula not found in source material'
        });
      }
    });

    return {
      has_fake_formulas: fakeFormulas.length > 0,
      fake_formulas: fakeFormulas,
      confidence: fakeFormulas.length === 0 ? 100 : Math.max(0, 100 - (fakeFormulas.length * 20))
    };
  }

  /**
   * Extract formulas from text
   */
  extractFormulas(text) {
    const formulas = [];
    
    // Mathematical equations
    const equationPattern = /[a-z]+\s*=\s*[a-z0-9+\-*/^()]+/gi;
    const equations = text.match(equationPattern);
    if (equations) {
      formulas.push(...equations);
    }

    // LaTeX formulas
    const latexPattern = /\$\$[^$]+\$\$/g;
    const latex = text.match(latexPattern);
    if (latex) {
      formulas.push(...latex);
    }

    return [...new Set(formulas)]; // Remove duplicates
  }

  /**
   * Check if two formulas match
   */
  formulasMatch(formula1, formula2) {
    const normalized1 = formula1.toLowerCase().replace(/\s+/g, '');
    const normalized2 = formula2.toLowerCase().replace(/\s+/g, '');
    return normalized1 === normalized2;
  }

  /**
   * Check for fake definitions
   */
  detectFakeDefinitions(generatedContent, originalContent) {
    const generatedDefs = this.extractDefinitions(generatedContent);
    const originalDefs = this.extractDefinitions(originalContent);
    
    const fakeDefinitions = [];

    generatedDefs.forEach(def => {
      const isReal = originalDefs.some(original => 
        this.definitionsMatch(def, original)
      );
      
      if (!isReal) {
        fakeDefinitions.push({
          term: def.term,
          definition: def.definition,
          reason: 'Definition not found in source material'
        });
      }
    });

    return {
      has_fake_definitions: fakeDefinitions.length > 0,
      fake_definitions: fakeDefinitions,
      confidence: fakeDefinitions.length === 0 ? 100 : Math.max(0, 100 - (fakeDefinitions.length * 15))
    };
  }

  /**
   * Extract definitions from text
   */
  extractDefinitions(text) {
    const definitions = [];
    const patterns = [
      /\b([A-Z][a-z]+)\s+(?:is|means|refers to)\s+([^.]+\.)/gi,
      /\bdefine\s+([a-z]+)\s+(?:as|:)\s+([^.]+\.)/gi
    ];

    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        definitions.push({
          term: match[1],
          definition: match[2]
        });
      }
    });

    return definitions;
  }

  /**
   * Check if two definitions match
   */
  definitionsMatch(def1, def2) {
    return def1.term.toLowerCase() === def2.term.toLowerCase();
  }

  /**
   * Check for invented examples
   */
  detectInventedExamples(generatedContent, originalContent) {
    const generatedExamples = this.extractExamples(generatedContent);
    const originalExamples = this.extractExamples(originalContent);
    
    const inventedExamples = [];

    generatedExamples.forEach(example => {
      const isReal = originalExamples.some(original => 
        this.examplesMatch(example, original)
      );
      
      if (!isReal) {
        inventedExamples.push({
          example: example,
          reason: 'Example not found in source material'
        });
      }
    });

    return {
      has_invented_examples: inventedExamples.length > 0,
      invented_examples: inventedExamples,
      confidence: inventedExamples.length === 0 ? 100 : Math.max(0, 100 - (inventedExamples.length * 10))
    };
  }

  /**
   * Extract examples from text
   */
  extractExamples(text) {
    const examples = [];
    const patterns = [
      /\b(?:for example|for instance|e\.g\.|such as)\s+([^.]+\.)/gi,
      /\bexample\s*[:\s]+([^.]+\.)/gi
    ];

    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        examples.push(match[1]);
      }
    });

    return [...new Set(examples)];
  }

  /**
   * Check if two examples match
   */
  examplesMatch(example1, example2) {
    const words1 = example1.toLowerCase().split(/\s+/);
    const words2 = example2.toLowerCase().split(/\s+/);
    
    const commonWords = words1.filter(w => words2.includes(w));
    const matchPercentage = commonWords.length / Math.max(words1.length, words2.length);
    
    return matchPercentage >= 0.5;
  }

  /**
   * Comprehensive hallucination check
   */
  async comprehensiveCheck(generatedContent, originalContent) {
    const groundingCheck = await this.checkGrounding(generatedContent, originalContent);
    const formulaCheck = this.detectFakeFormulas(generatedContent, originalContent);
    const definitionCheck = this.detectFakeDefinitions(generatedContent, originalContent);
    const exampleCheck = this.detectInventedExamples(generatedContent, originalContent);

    const hasAnyHallucinations = 
      groundingCheck.has_hallucinations ||
      formulaCheck.has_fake_formulas ||
      definitionCheck.has_fake_definitions ||
      exampleCheck.has_invented_examples;

    const overallConfidence = Math.round(
      (groundingCheck.confidence + 
       formulaCheck.confidence + 
       definitionCheck.confidence + 
       exampleCheck.confidence) / 4
    );

    return {
      has_hallucinations: hasAnyHallucinations,
      overall_confidence: overallConfidence,
      grounded_percentage: groundingCheck.grounded_percentage,
      checks: {
        grounding: groundingCheck,
        formulas: formulaCheck,
        definitions: definitionCheck,
        examples: exampleCheck
      },
      recommendations: this.getRecommendations(overallConfidence, hasAnyHallucinations),
      safe_to_use: overallConfidence >= this.confidenceThreshold && !hasAnyHallucinations
    };
  }

  /**
   * Get recommendations based on check results
   */
  getRecommendations(confidence, hasHallucinations) {
    const recommendations = [];

    if (hasHallucinations) {
      recommendations.push('Review generated content for accuracy');
      recommendations.push('Cross-check with source material');
    }

    if (confidence < this.confidenceThreshold) {
      recommendations.push('Regenerate with stricter grounding');
      recommendations.push('Reduce creative freedom in generation');
    }

    if (confidence < this.groundedThreshold) {
      recommendations.push('Use source material more extensively');
      recommendations.push('Add more citations and references');
    }

    if (recommendations.length === 0) {
      recommendations.push('Content appears well-grounded');
    }

    return recommendations;
  }

  /**
   * Sanitize generated content to reduce hallucinations
   */
  sanitizeContent(generatedContent, originalContent) {
    // Remove statements that are not grounded
    const sentences = this.splitIntoSentences(generatedContent);
    const originalSentences = this.splitIntoSentences(originalContent);
    
    const groundedSentences = sentences.filter(sentence => 
      this.isSentenceGrounded(sentence, originalSentences)
    );

    return groundedSentences.join('. ');
  }

  /**
   * Add source references to generated content
   */
  addSourceReferences(generatedContent, originalContent) {
    const sentences = this.splitIntoSentences(generatedContent);
    const originalSentences = this.splitIntoSentences(originalContent);
    
    const referencedSentences = sentences.map(sentence => {
      const sourceIndex = this.findSourceIndex(sentence, originalSentences);
      if (sourceIndex !== -1) {
        return `${sentence} [Source: ${sourceIndex + 1}]`;
      }
      return sentence;
    });

    return referencedSentences.join('. ');
  }

  /**
   * Find the index of a sentence in source material
   */
  findSourceIndex(sentence, sourceSentences) {
    const words = sentence.toLowerCase().split(/\s+/);
    let bestMatch = -1;
    let bestMatchCount = 0;

    sourceSentences.forEach((source, index) => {
      const lowerSource = source.toLowerCase();
      const matchCount = words.filter(w => lowerSource.includes(w)).length;
      
      if (matchCount > bestMatchCount) {
        bestMatchCount = matchCount;
        bestMatch = index;
      }
    });

    return bestMatchCount > 2 ? bestMatch : -1;
  }

  /**
   * Validate content before final output
   */
  async validateForOutput(generatedContent, originalContent) {
    const check = await this.comprehensiveCheck(generatedContent, originalContent);

    if (!check.safe_to_use) {
      console.warn('Content validation failed:', check.recommendations);
      
      // Attempt to sanitize
      const sanitized = this.sanitizeContent(generatedContent, originalContent);
      const recheck = await this.checkGrounding(sanitized, originalContent);
      
      if (recheck.grounded_percentage >= this.groundedThreshold) {
        return {
          valid: true,
          content: sanitized,
          warnings: check.recommendations,
          original_confidence: check.overall_confidence,
          sanitized_confidence: recheck.confidence
        };
      }

      return {
        valid: false,
        content: generatedContent,
        warnings: check.recommendations,
        confidence: check.overall_confidence,
        reason: 'Content could not be sufficiently grounded'
      };
    }

    return {
      valid: true,
      content: generatedContent,
      warnings: [],
      confidence: check.overall_confidence
    };
  }
}

export default new HallucinationGuard();
