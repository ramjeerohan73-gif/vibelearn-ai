import { aiManager } from '../ai/aiManager.js';

/**
 * Concept Extractor - Extracts important concepts, definitions, formulas, examples, relationships
 */
export class ConceptExtractor {
  constructor() {
    this.definitionPatterns = [
      /\b(define|definition|means|refers to|is defined as)\b[:\s]*([^.]+\.)/gi,
      /\b([A-Z][a-z]+)\s+(?:is|means|refers to)\s+([^.]+\.)/gi
    ];

    this.formulaPatterns = [
      /[a-z]+\s*=\s*[a-z0-9+\-*/^()]+/gi,  // Simple equations
      /\$\$[^$]+\$\$/g,                      // LaTeX formulas
      /\\[a-z]+\{[^}]+\}/g                   // LaTeX commands
    ];

    this.examplePatterns = [
      /\b(?:for example|for instance|e\.g\.|such as|including)\b[:\s]*([^.]+\.)/gi,
      /\bexample\b[:\s]*([^.]+\.)/gi
    ];

    this.relationshipPatterns = [
      /\b(?:related to|associated with|connected to|linked to)\b/gi,
      /\b(?:depends on|requires|needs)\b/gi,
      /\b(?:causes|leads to|results in)\b/gi,
      /\b(?:part of|component of|element of)\b/gi
    ];
  }

  /**
   * Extract important concepts from text
   */
  extractImportantConcepts(text, limit = 10) {
    const concepts = [];
    const lines = text.split('\n');

    // Look for capitalized terms that might be concepts
    lines.forEach(line => {
      const words = line.split(/\s+/);
      words.forEach(word => {
        const trimmed = word.trim();
        // Capitalized words that aren't at the start of a sentence
        if (/^[A-Z][a-z]+$/.test(trimmed) && 
            !concepts.includes(trimmed) &&
            concepts.length < limit) {
          concepts.push(trimmed);
        }
      });
    });

    // Also look for bold/markdown emphasis
    const boldMatches = text.match(/\*\*([^*]+)\*\*/g);
    if (boldMatches) {
      boldMatches.forEach(match => {
        const concept = match.replace(/\*\*/g, '');
        if (!concepts.includes(concept) && concepts.length < limit) {
          concepts.push(concept);
        }
      });
    }

    return concepts;
  }

  /**
   * Extract definitions from text
   */
  extractDefinitions(text, limit = 10) {
    const definitions = [];

    this.definitionPatterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (definitions.length >= limit) break;
        
        const term = match[2] || match[1];
        const definition = match[0];
        
        definitions.push({
          term: term.trim(),
          definition: definition.trim(),
          context: match.index
        });
      }
    });

    return definitions;
  }

  /**
   * Extract formulas from text
   */
  extractFormulas(text, limit = 10) {
    const formulas = [];

    this.formulaPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(formula => {
          if (formulas.length >= limit) return;
          if (!formulas.includes(formula)) {
            formulas.push({
              formula: formula.trim(),
              type: this.detectFormulaType(formula)
            });
          }
        });
      }
    });

    return formulas;
  }

  /**
   * Detect formula type
   */
  detectFormulaType(formula) {
    if (formula.includes('$$') || formula.includes('\\')) {
      return 'latex';
    }
    if (formula.includes('=')) {
      return 'equation';
    }
    return 'expression';
  }

  /**
   * Extract examples from text
   */
  extractExamples(text, limit = 10) {
    const examples = [];

    this.examplePatterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (examples.length >= limit) break;
        
        examples.push({
          example: match[0].trim(),
          context: match.index
        });
      }
    });

    return examples;
  }

  /**
   * Extract relationships between concepts
   */
  extractRelationships(text, limit = 10) {
    const relationships = [];
    const lines = text.split('\n');

    lines.forEach(line => {
      if (relationships.length >= limit) return;

      this.relationshipPatterns.forEach(pattern => {
        const match = line.match(pattern);
        if (match) {
          const words = line.split(/\s+/);
          const relationship = match[0];
          
          // Try to extract the related terms
          const relationshipIndex = words.findIndex(w => 
            relationship.toLowerCase().includes(w.toLowerCase())
          );

          if (relationshipIndex > 0 && relationshipIndex < words.length - 1) {
            relationships.push({
              source: words[relationshipIndex - 1].replace(/[.,;]/g, ''),
              relationship: relationship,
              target: words[relationshipIndex + 1].replace(/[.,;]/g, '')
            });
          }
        }
      });
    });

    return relationships;
  }

  /**
   * Extract case studies
   */
  extractCaseStudies(text, limit = 5) {
    const caseStudies = [];
    const caseStudyKeywords = ['case study', 'case study:', 'example:', 'real-world example'];

    const lines = text.split('\n');
    let inCaseStudy = false;
    let currentCaseStudy = [];

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      
      if (caseStudyKeywords.some(keyword => lowerLine.includes(keyword))) {
        if (inCaseStudy && currentCaseStudy.length > 0) {
          caseStudies.push(currentCaseStudy.join('\n'));
          if (caseStudies.length >= limit) return;
        }
        inCaseStudy = true;
        currentCaseStudy = [line];
      } else if (inCaseStudy) {
        if (line.trim() === '' || lowerLine.startsWith('chapter') || lowerLine.startsWith('section')) {
          inCaseStudy = false;
          if (currentCaseStudy.length > 0) {
            caseStudies.push(currentCaseStudy.join('\n'));
            currentCaseStudy = [];
          }
        } else {
          currentCaseStudy.push(line);
        }
      }
    });

    // Don't forget the last case study
    if (inCaseStudy && currentCaseStudy.length > 0 && caseStudies.length < limit) {
      caseStudies.push(currentCaseStudy.join('\n'));
    }

    return caseStudies;
  }

  /**
   * Extract processes and procedures
   */
  extractProcesses(text, limit = 5) {
    const processes = [];
    const processKeywords = ['process', 'procedure', 'steps', 'method', 'algorithm', 'workflow'];

    const lines = text.split('\n');
    let inProcess = false;
    let currentProcess = [];

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      
      if (processKeywords.some(keyword => lowerLine.includes(keyword))) {
        if (inProcess && currentProcess.length > 0) {
          processes.push(currentProcess.join('\n'));
          if (processes.length >= limit) return;
        }
        inProcess = true;
        currentProcess = [line];
      } else if (inProcess) {
        if (line.trim() === '' || /^\d+\./.test(line) && currentProcess.length > 3) {
          inProcess = false;
          if (currentProcess.length > 0) {
            processes.push(currentProcess.join('\n'));
            currentProcess = [];
          }
        } else {
          currentProcess.push(line);
        }
      }
    });

    if (inProcess && currentProcess.length > 0 && processes.length < limit) {
      processes.push(currentProcess.join('\n'));
    }

    return processes;
  }

  /**
   * Comprehensive extraction using AI
   */
  async extractWithAI(text) {
    try {
      const result = await aiManager.generateKnowledgeGraph(text);
      return {
        concepts: result.concepts || [],
        relationships: result.relationships || [],
        nodes: result.nodes || [],
        edges: result.edges || [],
        semantic_map: result.semantic_map || {}
      };
    } catch (error) {
      console.error('AI concept extraction failed, using fallback:', error);
      return this.extractLocally(text);
    }
  }

  /**
   * Local extraction fallback
   */
  extractLocally(text) {
    return {
      concepts: this.extractImportantConcepts(text, 20),
      definitions: this.extractDefinitions(text, 15),
      formulas: this.extractFormulas(text, 10),
      examples: this.extractExamples(text, 15),
      relationships: this.extractRelationships(text, 15),
      case_studies: this.extractCaseStudies(text, 5),
      processes: this.extractProcesses(text, 5)
    };
  }

  /**
   * Main extraction method
   */
  async extract(text, useAI = true) {
    if (useAI) {
      return await this.extractWithAI(text);
    }
    return this.extractLocally(text);
  }
}

export default new ConceptExtractor();
