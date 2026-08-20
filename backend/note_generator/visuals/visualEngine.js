import mindMapGenerator from './mindMapGenerator.js';
import flowchartGenerator from './flowchartGenerator.js';
import diagramGenerator from './diagramGenerator.js';
import tableGenerator from './tableGenerator.js';

/**
 * Visual Learning Engine - Decides when and what visual elements to generate
 */
export class VisualEngine {
  constructor() {
    this.generators = {
      mindMap: mindMapGenerator,
      flowchart: flowchartGenerator,
      diagram: diagramGenerator,
      table: tableGenerator
    };

    this.subjectVisualPreferences = {
      biology: {
        priority: ['diagram', 'flowchart', 'table', 'mindMap'],
        reasoning: 'Biological processes benefit from diagrams and flowcharts'
      },
      physics: {
        priority: ['flowchart', 'diagram', 'table', 'mindMap'],
        reasoning: 'Physics concepts benefit from flowcharts and mathematical tables'
      },
      chemistry: {
        priority: ['table', 'diagram', 'flowchart', 'mindMap'],
        reasoning: 'Chemical data benefits from tables and reaction diagrams'
      },
      mathematics: {
        priority: ['table', 'flowchart', 'mindMap', 'diagram'],
        reasoning: 'Mathematical concepts benefit from tables and flowcharts'
      },
      history: {
        priority: ['diagram', 'mindMap', 'table', 'flowchart'],
        reasoning: 'Historical events benefit from timelines and mind maps'
      },
      computer_science: {
        priority: ['flowchart', 'diagram', 'mindMap', 'table'],
        reasoning: 'Programming concepts benefit from flowcharts and diagrams'
      },
      default: {
        priority: ['mindMap', 'table', 'diagram', 'flowchart'],
        reasoning: 'General content benefits from mind maps and tables'
      }
    };
  }

  /**
   * Analyze content and determine what visuals to generate
   */
  analyzeAndGenerate(content, subject, concepts) {
    const analysis = this.analyzeContent(content, subject);
    const recommendations = this.getRecommendations(analysis);
    const visuals = this.generateVisuals(content, subject, concepts, recommendations);

    return {
      analysis: analysis,
      recommendations: recommendations,
      visuals: visuals,
      metadata: {
        visualCount: visuals.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Analyze content for visual potential
   */
  analyzeContent(content, subject) {
    const wordCount = content.split(/\s+/).length;
    const hasFormulas = this.hasFormulas(content);
    const hasProcesses = this.hasProcesses(content);
    const hasComparisons = this.hasComparisons(content);
    const hasData = this.hasData(content);
    const hasTimeline = this.hasTimeline(content);

    return {
      wordCount,
      hasFormulas,
      hasProcesses,
      hasComparisons,
      hasData,
      hasTimeline,
      subject: subject,
      complexity: this.assessComplexity(content),
      visualPotential: this.calculateVisualPotential(hasFormulas, hasProcesses, hasComparisons, hasData, hasTimeline)
    };
  }

  /**
   * Check if content has formulas
   */
  hasFormulas(content) {
    const formulaPatterns = [
      /[a-z]+\s*=\s*[a-z0-9+\-*/^()]+/gi,
      /\$\$[^$]+\$\$/g,
      /\\[a-z]+\{[^}]+\}/g
    ];

    return formulaPatterns.some(pattern => pattern.test(content));
  }

  /**
   * Check if content has processes
   */
  hasProcesses(content) {
    const processKeywords = ['process', 'procedure', 'steps', 'workflow', 'algorithm', 'cycle'];
    return processKeywords.some(keyword => content.toLowerCase().includes(keyword));
  }

  /**
   * Check if content has comparisons
   */
  hasComparisons(content) {
    const comparisonKeywords = ['compare', 'contrast', 'versus', 'vs', 'difference', 'similar'];
    return comparisonKeywords.some(keyword => content.toLowerCase().includes(keyword));
  }

  /**
   * Check if content has data
   */
  hasData(content) {
    const dataPatterns = [
      /\d+[%]/g,  // Percentages
      /\$\d+/g,    // Currency
      /\d+\s*(kg|g|mg|lb|oz)/gi,  // Weights
      /\d+\s*(m|cm|km|ft|in)/gi   // Lengths
    ];

    return dataPatterns.some(pattern => pattern.test(content));
  }

  /**
   * Check if content has timeline
   */
  hasTimeline(content) {
    const timelineKeywords = ['timeline', 'chronology', 'era', 'period', 'century', 'bc', 'ad', 'bce', 'ce'];
    return timelineKeywords.some(keyword => content.toLowerCase().includes(keyword));
  }

  /**
   * Assess content complexity
   */
  assessComplexity(content) {
    const complexPatterns = [
      /theorem|proof|derivation/gi,
      /complex|sophisticated|advanced/gi,
      /multiple|various|several/gi
    ];

    const matchCount = complexPatterns.reduce((count, pattern) => {
      const matches = content.match(pattern);
      return count + (matches ? matches.length : 0);
    }, 0);

    if (matchCount > 3) return 'high';
    if (matchCount > 1) return 'medium';
    return 'low';
  }

  /**
   * Calculate visual potential score
   */
  calculateVisualPotential(hasFormulas, hasProcesses, hasComparisons, hasData, hasTimeline) {
    let score = 0;
    
    if (hasFormulas) score += 20;
    if (hasProcesses) score += 25;
    if (hasComparisons) score += 20;
    if (hasData) score += 20;
    if (hasTimeline) score += 15;

    return Math.min(100, score);
  }

  /**
   * Get visual recommendations
   */
  getRecommendations(analysis) {
    const preferences = this.subjectVisualPreferences[analysis.subject.toLowerCase()] || 
                      this.subjectVisualPreferences.default;
    
    const recommendations = [];

    // Always recommend mind map for concept organization
    recommendations.push({
      type: 'mindMap',
      priority: 'high',
      reason: 'Organizes concepts and relationships',
      confidence: 85
    });

    // Recommend based on content analysis
    if (analysis.hasProcesses) {
      recommendations.push({
        type: 'flowchart',
        priority: 'high',
        reason: 'Visualizes process flow and steps',
        confidence: 90
      });
    }

    if (analysis.hasComparisons) {
      recommendations.push({
        type: 'table',
        priority: 'medium',
        reason: 'Compares items side by side',
        confidence: 80
      });
    }

    if (analysis.hasData) {
      recommendations.push({
        type: 'table',
        priority: 'high',
        reason: 'Presents data in structured format',
        confidence: 85
      });
    }

    if (analysis.hasTimeline) {
      recommendations.push({
        type: 'diagram',
        priority: 'medium',
        reason: 'Shows chronological progression',
        confidence: 75
      });
    }

    if (analysis.hasFormulas) {
      recommendations.push({
        type: 'diagram',
        priority: 'medium',
        reason: 'Visualizes mathematical relationships',
        confidence: 70
      });
    }

    // Sort by priority and confidence
    recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.confidence - a.confidence;
    });

    return recommendations.slice(0, 4); // Limit to top 4 recommendations
  }

  /**
   * Generate visuals based on recommendations
   */
  generateVisuals(content, subject, concepts, recommendations) {
    const visuals = [];

    recommendations.forEach(rec => {
      try {
        let visual;

        switch (rec.type) {
          case 'mindMap':
            visual = this.generators.mindMap.generateMindMap(concepts, subject);
            break;
          case 'flowchart':
            visual = this.generators.flowchart.generateFlowchart(content, subject);
            break;
          case 'diagram':
            visual = this.generators.diagram.generateDiagram(content, subject);
            break;
          case 'table':
            visual = this.generators.table.generateTable(content, subject);
            break;
          default:
            return;
        }

        if (visual) {
          visuals.push({
            type: rec.type,
            data: visual,
            recommendation: rec,
            format: 'json'
          });
        }
      } catch (error) {
        console.error(`Failed to generate ${rec.type}:`, error);
      }
    });

    return visuals;
  }

  /**
   * Generate specific visual type
   */
  generateVisual(content, subject, concepts, visualType) {
    const generator = this.generators[visualType];
    
    if (!generator) {
      throw new Error(`Unknown visual type: ${visualType}`);
    }

    switch (visualType) {
      case 'mindMap':
        return generator.generateMindMap(concepts, subject);
      case 'flowchart':
        return generator.generateFlowchart(content, subject);
      case 'diagram':
        return generator.generateDiagram(content, subject);
      case 'table':
        return generator.generateTable(content, subject);
      default:
        throw new Error(`Unknown visual type: ${visualType}`);
    }
  }

  /**
   * Convert visual to specific format
   */
  convertVisual(visual, format) {
    const generator = this.generators[visual.type];
    
    if (!generator) {
      throw new Error(`Unknown visual type: ${visual.type}`);
    }

    return generator.convertToFormat(visual.data, format);
  }

  /**
   * Determine if visual improves understanding
   */
  improvesUnderstanding(subject, content) {
    const analysis = this.analyzeContent(content, subject);
    return analysis.visualPotential > 50;
  }

  /**
   * Get visual statistics
   */
  getStatistics(visuals) {
    return {
      total: visuals.length,
      byType: this.countByType(visuals),
      averageConfidence: this.calculateAverageConfidence(visuals),
      formats: ['json', 'mermaid', 'html', 'svg', 'csv']
    };
  }

  /**
   * Count visuals by type
   */
  countByType(visuals) {
    const counts = {};
    
    visuals.forEach(visual => {
      counts[visual.type] = (counts[visual.type] || 0) + 1;
    });

    return counts;
  }

  /**
   * Calculate average confidence
   */
  calculateAverageConfidence(visuals) {
    if (visuals.length === 0) return 0;

    const totalConfidence = visuals.reduce((sum, visual) => {
      return sum + (visual.recommendation?.confidence || 0);
    }, 0);

    return Math.round(totalConfidence / visuals.length);
  }

  /**
   * Generate all recommended visuals
   */
  generateAll(content, subject, concepts) {
    const result = this.analyzeAndGenerate(content, subject, concepts);
    
    return {
      ...result,
      message: `Generated ${result.visuals.length} visual elements`,
      success: true
    };
  }

  /**
   * Generate minimal visuals (for quick response)
   */
  generateMinimal(content, subject, concepts) {
    const analysis = this.analyzeContent(content, subject);
    const topRecommendation = this.getRecommendations(analysis)[0];
    
    if (!topRecommendation) {
      return {
        visuals: [],
        message: 'No visuals recommended',
        success: false
      };
    }

    try {
      const visual = this.generateVisual(content, subject, concepts, topRecommendation.type);
      
      return {
        visuals: [{
          type: topRecommendation.type,
          data: visual,
          recommendation: topRecommendation,
          format: 'json'
        }],
        message: `Generated 1 visual element (${topRecommendation.type})`,
        success: true
      };
    } catch (error) {
      return {
        visuals: [],
        message: 'Failed to generate visual',
        success: false,
        error: error.message
      };
    }
  }
}

export default new VisualEngine();
