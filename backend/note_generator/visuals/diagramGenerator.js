/**
 * Diagram Generator - Creates various types of diagrams
 */
export class DiagramGenerator {
  constructor() {
    this.diagramTypes = {
      timeline: {
        subjects: ['history', 'geography', 'literature', 'political science'],
        keywords: ['timeline', 'chronology', 'era', 'period', 'century', 'dates']
      },
      comparison: {
        subjects: ['biology', 'chemistry', 'physics', 'economics'],
        keywords: ['compare', 'contrast', 'difference', 'similar', 'versus', 'vs']
      },
      hierarchy: {
        subjects: ['biology', 'computer science', 'mathematics'],
        keywords: ['hierarchy', 'classification', 'taxonomy', 'structure', 'organization']
      },
      cycle: {
        subjects: ['biology', 'chemistry', 'environmental science'],
        keywords: ['cycle', 'circular', 'loop', 'iteration', 'repeating']
      },
      network: {
        subjects: ['computer science', 'physics', 'sociology'],
        keywords: ['network', 'connection', 'relationship', 'interconnected', 'web']
      }
    };
  }

  /**
   * Generate appropriate diagram based on content
   */
  generateDiagram(content, subject) {
    const diagramType = this.detectDiagramType(content, subject);
    
    switch (diagramType) {
      case 'timeline':
        return this.generateTimeline(content);
      case 'comparison':
        return this.generateComparison(content);
      case 'hierarchy':
        return this.generateHierarchy(content);
      case 'cycle':
        return this.generateCycle(content);
      case 'network':
        return this.generateNetwork(content);
      default:
        return this.generateGeneric(content);
    }
  }

  /**
   * Detect appropriate diagram type
   */
  detectDiagramType(content, subject) {
    const lowerContent = content.toLowerCase();
    
    for (const [type, config] of Object.entries(this.diagramTypes)) {
      const hasSubject = config.subjects.includes(subject.toLowerCase());
      const hasKeywords = config.keywords.some(keyword => lowerContent.includes(keyword));
      
      if (hasSubject || hasKeywords) {
        return type;
      }
    }
    
    return 'generic';
  }

  /**
   * Generate timeline diagram
   */
  generateTimeline(content) {
    const events = this.extractEvents(content);
    
    return {
      id: this.generateId(),
      type: 'timeline',
      events: events,
      metadata: {
        eventCount: events.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Extract events for timeline
   */
  extractEvents(content) {
    const lines = content.split('\n');
    const events = [];
    const datePatterns = [
      /\b(\d{4})\b/,  // Years
      /\b(\d{1,2}(?:st|nd|rd|th)\s+century)\b/i,  // Centuries
      /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s*\d{4}\b/i  // Full dates
    ];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      let date = null;
      
      datePatterns.forEach(pattern => {
        const match = trimmed.match(pattern);
        if (match) {
          date = match[0];
        }
      });

      if (date || trimmed.length > 10) {
        events.push({
          date: date || 'Unknown',
          description: trimmed,
          order: index
        });
      }
    });

    return events.slice(0, 10).sort((a, b) => a.order - b.order);
  }

  /**
   * Generate comparison diagram
   */
  generateComparison(content) {
    const items = this.extractComparableItems(content);
    
    return {
      id: this.generateId(),
      type: 'comparison',
      items: items,
      metadata: {
        itemCount: items.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Extract comparable items
   */
  extractComparableItems(content) {
    const lines = content.split('\n');
    const items = [];
    const comparisonKeywords = ['versus', 'vs', 'compared to', 'unlike', 'similar to', 'both', 'either'];

    lines.forEach(line => {
      const trimmed = line.trim();
      const hasComparison = comparisonKeywords.some(keyword => 
        trimmed.toLowerCase().includes(keyword)
      );

      if (hasComparison || trimmed.includes('|') || trimmed.includes('vs')) {
        const parts = trimmed.split(/vs|versus|\|/).map(p => p.trim());
        if (parts.length >= 2) {
          items.push({
            item1: parts[0],
            item2: parts[1],
            criteria: this.extractCriteria(trimmed)
          });
        }
      }
    });

    return items.slice(0, 5);
  }

  /**
   * Extract comparison criteria
   */
  extractCriteria(text) {
    const criteriaKeywords = ['price', 'size', 'color', 'function', 'purpose', 'advantage', 'disadvantage'];
    const found = [];

    criteriaKeywords.forEach(keyword => {
      if (text.toLowerCase().includes(keyword)) {
        found.push(keyword);
      }
    });

    return found;
  }

  /**
   * Generate hierarchy diagram
   */
  generateHierarchy(content) {
    const levels = this.extractHierarchyLevels(content);
    
    return {
      id: this.generateId(),
      type: 'hierarchy',
      levels: levels,
      metadata: {
        levelCount: levels.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Extract hierarchy levels
   */
  extractHierarchyLevels(content) {
    const lines = content.split('\n');
    const levels = [];
    let currentLevel = 0;

    lines.forEach(line => {
      const trimmed = line.trim();
      const indent = line.search(/\S/);
      
      // Determine level based on indentation
      const level = Math.floor(indent / 2);
      
      if (trimmed.length > 0) {
        if (!levels[level]) {
          levels[level] = [];
        }
        levels[level].push(trimmed);
      }
    });

    return levels.filter(level => level && level.length > 0);
  }

  /**
   * Generate cycle diagram
   */
  generateCycle(content) {
    const steps = this.extractCycleSteps(content);
    
    return {
      id: this.generateId(),
      type: 'cycle',
      steps: steps,
      metadata: {
        stepCount: steps.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Extract cycle steps
   */
  extractCycleSteps(content) {
    const cycleKeywords = ['phase', 'stage', 'step', 'round', 'iteration'];
    const lines = content.split('\n');
    const steps = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      const hasCycleKeyword = cycleKeywords.some(keyword => 
        trimmed.toLowerCase().includes(keyword)
      );

      if (hasCycleKeyword || /^\d+\./.test(trimmed)) {
        steps.push({
          label: trimmed.replace(/^\d+\.\s*/, ''),
          order: steps.length
        });
      }
    });

    return steps.slice(0, 8);
  }

  /**
   * Generate network diagram
   */
  generateNetwork(content) {
    const nodes = this.extractNetworkNodes(content);
    const connections = this.extractConnections(content, nodes);
    
    return {
      id: this.generateId(),
      type: 'network',
      nodes: nodes,
      connections: connections,
      metadata: {
        nodeCount: nodes.length,
        connectionCount: connections.length,
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Extract network nodes
   */
  extractNetworkNodes(content) {
    const words = content.split(/\s+/);
    const nodeCandidates = words.filter(w => 
      w.length > 5 && /^[A-Z]/.test(w)
    );

    return [...new Set(nodeCandidates)].slice(0, 10).map((word, index) => ({
      id: `node_${index}`,
      label: word,
      type: 'entity'
    }));
  }

  /**
   * Extract connections between nodes
   */
  extractConnections(content, nodes) {
    const connections = [];
    const connectionKeywords = ['connected', 'linked', 'related', 'associated', 'bound'];

    nodes.forEach((node, i) => {
      nodes.forEach((otherNode, j) => {
        if (i !== j) {
          const connectionPattern = new RegExp(`${node.label.toLowerCase()}.*?(?:${connectionKeywords.join('|')}).*?${otherNode.label.toLowerCase()}`, 'i');
          if (connectionPattern.test(content.toLowerCase())) {
            connections.push({
              source: node.id,
              target: otherNode.id,
              type: 'related'
            });
          }
        }
      });
    });

    return connections.slice(0, 15);
  }

  /**
   * Generate generic diagram
   */
  generateGeneric(content) {
    return {
      id: this.generateId(),
      type: 'generic',
      description: 'Generic diagram representation',
      content: content.substring(0, 500),
      metadata: {
        generatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Convert diagram to different formats
   */
  convertToFormat(diagram, format) {
    switch (format) {
      case 'mermaid':
        return this.toMermaid(diagram);
      case 'json':
        return JSON.stringify(diagram, null, 2);
      case 'svg':
        return this.toSVG(diagram);
      default:
        return diagram;
    }
  }

  /**
   * Convert to Mermaid format
   */
  toMermaid(diagram) {
    switch (diagram.type) {
      case 'timeline':
        return this.timelineToMermaid(diagram);
      case 'comparison':
        return this.comparisonToMermaid(diagram);
      case 'hierarchy':
        return this.hierarchyToMermaid(diagram);
      case 'cycle':
        return this.cycleToMermaid(diagram);
      case 'network':
        return this.networkToMermaid(diagram);
      default:
        return 'graph TD\n  A[Generic Diagram]';
    }
  }

  timelineToMermaid(diagram) {
    let mermaid = 'timeline\n';
    diagram.events.forEach(event => {
      mermaid += `  ${event.date} : ${event.description}\n`;
    });
    return mermaid;
  }

  comparisonToMermaid(diagram) {
    let mermaid = 'graph LR\n';
    diagram.items.forEach((item, index) => {
      mermaid += `  A${index}[${item.item1}] -->|${item.criteria.join(', ')}| B${index}[${item.item2}]\n`;
    });
    return mermaid;
  }

  hierarchyToMermaid(diagram) {
    let mermaid = 'graph TD\n';
    diagram.levels.forEach((level, levelIndex) => {
      level.forEach((item, itemIndex) => {
        const nodeId = `L${levelIndex}I${itemIndex}`;
        mermaid += `  ${nodeId}[${item}]\n`;
        
        if (levelIndex > 0 && itemIndex === 0) {
          const parentLevel = diagram.levels[levelIndex - 1];
          if (parentLevel && parentLevel[0]) {
            mermaid += `  L${levelIndex - 1}I0 --> ${nodeId}\n`;
          }
        }
      });
    });
    return mermaid;
  }

  cycleToMermaid(diagram) {
    let mermaid = 'graph TD\n';
    diagram.steps.forEach((step, index) => {
      const nextIndex = (index + 1) % diagram.steps.length;
      mermaid += `  S${index}[${step.label}] --> S${nextIndex}[${diagram.steps[nextIndex].label}]\n`;
    });
    return mermaid;
  }

  networkToMermaid(diagram) {
    let mermaid = 'graph TD\n';
    diagram.nodes.forEach(node => {
      mermaid += `  ${node.id}[${node.label}]\n`;
    });
    diagram.connections.forEach(conn => {
      mermaid += `  ${conn.source} --> ${conn.target}\n`;
    });
    return mermaid;
  }

  /**
   * Convert to SVG format (basic)
   */
  toSVG(diagram) {
    return `<svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f0f0f0"/>
      <text x="300" y="200" text-anchor="middle" font-size="16">${diagram.type} diagram</text>
      <text x="300" y="220" text-anchor="middle" font-size="12">SVG rendering requires additional library</text>
    </svg>`;
  }

  /**
   * Determine if diagram should be generated
   */
  shouldGenerate(subject, content) {
    const diagramSubjects = Object.values(this.diagramTypes).flatMap(config => config.subjects);
    const diagramKeywords = Object.values(this.diagramTypes).flatMap(config => config.keywords);
    
    const lowerContent = content.toLowerCase();
    
    const hasDiagramSubject = diagramSubjects.includes(subject.toLowerCase());
    const hasDiagramKeywords = diagramKeywords.some(keyword => lowerContent.includes(keyword));
    
    return hasDiagramSubject || hasDiagramKeywords;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `diagram_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new DiagramGenerator();
