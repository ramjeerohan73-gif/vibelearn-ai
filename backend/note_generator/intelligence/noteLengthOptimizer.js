/**
 * Smart Note Length Optimizer - Determines optimal note length based on content analysis
 */
export class NoteLengthOptimizer {
  constructor() {
    this.pageWordEstimates = {
      2: 500,    // ~500 words per page
      5: 1200,   // ~1200 words per page
      10: 2500,  // ~2500 words per page
      15: 3750,  // ~3750 words per page
      20: 5000   // ~5000 words per page
    };
  }

  /**
   * Analyze content to determine optimal note length
   */
  analyzeContent(content, questionCount, conceptCount) {
    const wordCount = this.countWords(content);
    const complexity = this.assessComplexity(content);
    const density = this.assessContentDensity(content);

    return {
      word_count: wordCount,
      complexity: complexity,
      density: density,
      question_count: questionCount,
      concept_count: conceptCount
    };
  }

  /**
   * Count words in content
   */
  countWords(content) {
    return content.split(/\s+/).length;
  }

  /**
   * Assess content complexity
   */
  assessComplexity(content) {
    const lowerContent = content.toLowerCase();
    
    const complexityIndicators = {
      high: ['theorem', 'proof', 'derivation', 'algorithm', 'complex', 'advanced', 'sophisticated', 'theoretical'],
      medium: ['example', 'application', 'practical', 'standard', 'typical', 'common'],
      low: ['basic', 'simple', 'introduction', 'overview', 'summary', 'easy']
    };

    let highScore = 0;
    let mediumScore = 0;
    let lowScore = 0;

    complexityIndicators.high.forEach(word => {
      if (lowerContent.includes(word)) highScore++;
    });
    complexityIndicators.medium.forEach(word => {
      if (lowerContent.includes(word)) mediumScore++;
    });
    complexityIndicators.low.forEach(word => {
      if (lowerContent.includes(word)) lowScore++;
    });

    if (highScore > mediumScore && highScore > lowScore) {
      return 'high';
    } else if (mediumScore > lowScore) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * Assess content density (information per word)
   */
  assessContentDensity(content) {
    const wordCount = this.countWords(content);
    const uniqueWords = new Set(content.toLowerCase().split(/\s+/)).size;
    
    if (wordCount === 0) return 'low';
    
    const density = uniqueWords / wordCount;
    
    if (density > 0.6) return 'high';
    if (density > 0.4) return 'medium';
    return 'low';
  }

  /**
   * Determine if page selector should be shown
   */
  shouldShowPageSelector(questionCount) {
    return questionCount > 10;
  }

  /**
   * Get recommended page options
   */
  getRecommendedPages(analysis) {
    const { word_count, complexity, density, question_count } = analysis;

    // If questions <= 10, auto-generate without page selector
    if (question_count <= 10) {
      return {
        show_page_selector: false,
        recommended_pages: [0],
        auto_generate: true
      };
    }

    // Calculate recommended pages based on content
    let recommended = [];

    // Base recommendation on word count
    if (word_count < 1000) {
      recommended = [2, 5];
    } else if (word_count < 3000) {
      recommended = [5, 10];
    } else if (word_count < 6000) {
      recommended = [10, 15];
    } else {
      recommended = [15, 20];
    }

    // Adjust based on complexity
    if (complexity === 'high') {
      // High complexity needs more pages
      recommended = recommended.map(p => Math.min(p + 5, 20));
    } else if (complexity === 'low') {
      // Low complexity can be more concise
      recommended = recommended.map(p => Math.max(p - 2, 2));
    }

    // Adjust based on density
    if (density === 'high') {
      // High density can be more concise
      recommended = recommended.map(p => Math.max(p - 2, 2));
    } else if (density === 'low') {
      // Low density needs more pages
      recommended = recommended.map(p => Math.min(p + 3, 20));
    }

    // Remove duplicates and sort
    recommended = [...new Set(recommended)].sort((a, b) => a - b);

    // Ensure we have at least some options
    if (recommended.length === 0) {
      recommended = [5, 10, 15];
    }

    return {
      show_page_selector: true,
      recommended_pages: recommended,
      auto_generate: false,
      reasoning: this.getReasoning(analysis, recommended)
    };
  }

  /**
   * Get reasoning for page recommendations
   */
  getReasoning(analysis, recommended) {
    const reasons = [];

    if (analysis.word_count > 5000) {
      reasons.push('Large document size requires more pages');
    }
    if (analysis.complexity === 'high') {
      reasons.push('Complex content needs detailed explanation');
    }
    if (analysis.density === 'low') {
      reasons.push('Lower information density requires more space');
    }
    if (analysis.question_count > 20) {
      reasons.push('High question count indicates comprehensive coverage needed');
    }

    return reasons.join('; ');
  }

  /**
   * Optimize note length for specific mode
   */
  optimizeForMode(mode, analysis) {
    const modeMultipliers = {
      summary: 0.5,
      exam: 0.8,
      revision: 0.6,
      detailed: 1.2,
      crash: 0.2
    };

    const multiplier = modeMultipliers[mode] || 1;
    const baseRecommendation = this.getRecommendedPages(analysis);

    if (!baseRecommendation.show_page_selector) {
      return baseRecommendation;
    }

    const adjustedPages = baseRecommendation.recommended_pages.map(
      pages => Math.round(pages * multiplier)
    );

    // Ensure minimum of 2 pages if showing selector
    const filteredPages = adjustedPages.filter(p => p >= 2).sort((a, b) => a - b);

    return {
      show_page_selector: true,
      recommended_pages: filteredPages.length > 0 ? filteredPages : [5],
      auto_generate: false,
      mode: mode,
      reasoning: `Adjusted for ${mode} mode (${multiplier}x multiplier)`
    };
  }

  /**
   * Estimate word count for given page count
   */
  estimateWordCount(pageCount) {
    return this.pageWordEstimates[pageCount] || pageCount * 250;
  }

  /**
   * Validate page count selection
   */
  validatePageCount(pageCount, availableOptions) {
    if (!availableOptions.includes(pageCount)) {
      return {
        valid: false,
        message: `Invalid page count. Available options: ${availableOptions.join(', ')}`,
        suggested: availableOptions[0]
      };
    }

    return {
      valid: true,
      message: 'Valid page count selection'
    };
  }

  /**
   * Get optimal page count for content
   */
  getOptimalPageCount(content, questionCount, conceptCount, mode = 'summary') {
    const analysis = this.analyzeContent(content, questionCount, conceptCount);
    const recommendation = this.optimizeForMode(mode, analysis);

    return recommendation;
  }
}

export default new NoteLengthOptimizer();
