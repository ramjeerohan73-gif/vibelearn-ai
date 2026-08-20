/**
 * Flowchart Generator - Creates visual flowcharts from processes
 */
export class FlowchartGenerator {
  constructor() {
    this.processPatterns = {
      biology: {
        keywords: ['photosynthesis', 'respiration', 'cell division', 'protein synthesis'],
        steps: ['Input', 'Process', 'Output', 'Regulation']
      },
      physics: {
        keywords: ['force', 'motion', 'energy transfer', 'wave propagation'],
        steps: ['Initial State', 'Action', 'Reaction', 'Final State']
      },
      chemistry: {
        keywords: ['reaction', 'synthesis', 'decomposition', 'combustion'],
        steps: ['Reactants', 'Conditions', 'Process', 'Products']
      },
      programming: {
        keywords: ['algorithm', 'function', 'loop', 'condition'],
        steps: ['Input', 'Processing', 'Decision', 'Output']
      },
      default: {
        keywords: ['process', 'procedure', 'workflow', 'method'],
        steps: ['Start', 'Step 1', 'Step 2', 'Step 3', 'End']
      }
    };
  }

  /**
   * Generate flowchart from content
   */
  generateFlowchart(content, subject = 'default') {
    const template = this.processPatterns[subject] || this.processPatterns.default;
    
    const flowchart = {
      id: this.generateId(),
      type: 'flowchart',
      subject: subject,
      nodes: [],
      edges: [],
      metadata: {
        generatedAt: new Date().toISOString(),
        nodeCount: 0,
        edgeCount: 0
      }
    };

    // Extract process steps from content
    const steps = this.extractSteps(content, template.steps);
    
    // Create nodes
    steps.forEach((step, index) => {
      const nodeType = this.getNodeType(index, steps.length);
      flowchart.nodes.push({
        id: `node_${index}`,
        label: step,
        type: nodeType,
        position: { x: index * 200, y: 0 }
      });
    });

    // Create edges
    for (let i = 0; i < flowchart.nodes.length - 1; i++) {
      flowchart.edges.push({
        id: `edge_${i}`,
        source: flowchart.nodes[i].id,
        target: flowchart.nodes[i + 1].id,
        label: i === 0 ? 'Start' : 'Next'
      });
    }

    flowchart.metadata.nodeCount = flowchart.nodes.length;
    flowchart.metadata.edgeCount = flowchart.edges.length;

    return flowchart;
  }

  /**
   * Extract process steps from content
   */
  extractSteps(content, defaultSteps) {
    const lines = content.split('\n');
    const steps = [];
    
    // Look for numbered steps
    const numberedPattern = /^\d+\.\s+(.+)/;
    const bulletPattern = /^[-•]\s+(.+)/;
    const stepPattern = /step\s*\d*[:\s]+(.+)/i;

    lines.forEach(line => {
      const trimmed = line.trim();
      
      let match = trimmed.match(numberedPattern);
      if (match) {
        steps.push(match[1]);
        return;
      }

      match = trimmed.match(bulletPattern);
      if (match) {
        steps.push(match[1]);
        return;
      }

      match = trimmed.match(stepPattern);
      if (match) {
        steps.push(match[1]);
        return;
      }
    });

    // If no steps found, use default template
    if (steps.length === 0) {
      return defaultSteps;
    }

    return steps.slice(0, 10); // Limit to 10 steps
  }

  /**
   * Get node type based on position
   */
  getNodeType(index, totalNodes) {
    if (index === 0) return 'start';
    if (index === totalNodes - 1) return 'end';
    if (index === totalNodes - 2) return 'decision';
    return 'process';
  }

  /**
   * Generate flowchart for specific subject
   */
  generateForSubject(subject, content) {
    const template = this.processPatterns[subject];
    if (!template) {
      return this.generateFlowchart(content, 'default');
    }

    return this.generateFlowchart(content, subject);
  }

  /**
   * Convert flowchart to different formats
   */
  convertToFormat(flowchart, format) {
    switch (format) {
      case 'mermaid':
        return this.toMermaid(flowchart);
      case 'json':
        return JSON.stringify(flowchart, null, 2);
      case 'dot':
        return this.toDot(flowchart);
      case 'svg':
        return this.toSVG(flowchart);
      default:
        return flowchart;
    }
  }

  /**
   * Convert to Mermaid format
   */
  toMermaid(flowchart) {
    let mermaid = 'flowchart TD;\n';
    
    flowchart.nodes.forEach(node => {
      const shape = this.getMermaidShape(node.type);
      mermaid += `  ${node.id}${shape}${node.label}${shape}\n`;
    });

    flowchart.edges.forEach(edge => {
      mermaid += `  ${edge.source} -->|${edge.label}| ${edge.target}\n`;
    });

    return mermaid;
  }

  /**
   * Get Mermaid shape for node type
   */
  getMermaidShape(nodeType) {
    const shapes = {
      start: '([',
      end: '])',
      process: '[',
      decision: '{',
      io: '[/',
      data: '[('
    };
    return shapes[nodeType] || '[';
  }

  /**
   * Convert to DOT format (Graphviz)
   */
  toDot(flowchart) {
    let dot = 'digraph flowchart {\n';
    dot += '  rankdir=LR;\n';
    dot += '  node [shape=box];\n';
    
    flowchart.nodes.forEach(node => {
      const shape = this.getDotShape(node.type);
      dot += `  "${node.id}" [label="${node.label}", shape=${shape}];\n`;
    });

    flowchart.edges.forEach(edge => {
      dot += `  "${edge.source}" -> "${edge.target}" [label="${edge.label}"];\n`;
    });

    dot += '}';
    return dot;
  }

  /**
   * Get DOT shape for node type
   */
  getDotShape(nodeType) {
    const shapes = {
      start: 'oval',
      end: 'oval',
      process: 'box',
      decision: 'diamond',
      io: 'parallelogram',
      data: 'cylinder'
    };
    return shapes[nodeType] || 'box';
  }

  /**
   * Convert to SVG format (basic)
   */
  toSVG(flowchart) {
    let svg = '<svg width="800" height="200" xmlns="http://www.w3.org/2000/svg">\n';
    svg += '<defs>\n';
    svg += '  <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">\n';
    svg += '    <polygon points="0 0, 10 3.5, 0 7" fill="#333" />\n';
    svg += '  </marker>\n';
    svg += '</defs>\n';
    
    // Draw nodes
    flowchart.nodes.forEach((node, index) => {
      const x = 50 + index * 150;
      const y = 80;
      const width = 120;
      const height = 40;
      
      svg += `  <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#4CAF50" stroke="#333" stroke-width="2"/>\n`;
      svg += `  <text x="${x + width/2}" y="${y + height/2 + 5}" text-anchor="middle" fill="white" font-size="12">${node.label}</text>\n`;
    });

    // Draw edges
    flowchart.edges.forEach(edge => {
      const sourceIndex = flowchart.nodes.findIndex(n => n.id === edge.source);
      const targetIndex = flowchart.nodes.findIndex(n => n.id === edge.target);
      
      if (sourceIndex !== -1 && targetIndex !== -1) {
        const x1 = 50 + sourceIndex * 150 + 120;
        const y1 = 80 + 20;
        const x2 = 50 + targetIndex * 150;
        const y2 = 80 + 20;
        
        svg += `  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333" stroke-width="2" marker-end="url(#arrowhead)"/>\n`;
      }
    });

    svg += '</svg>';
    return svg;
  }

  /**
   * Determine if flowchart should be generated
   */
  shouldGenerate(subject, content) {
    const flowchartSubjects = ['biology', 'physics', 'chemistry', 'programming', 'computer science'];
    const flowchartKeywords = ['process', 'procedure', 'algorithm', 'workflow', 'cycle', 'sequence', 'steps'];
    
    const lowerContent = content.toLowerCase();
    
    const hasFlowchartSubject = flowchartSubjects.includes(subject.toLowerCase());
    const hasFlowchartKeywords = flowchartKeywords.some(keyword => lowerContent.includes(keyword));
    
    return hasFlowchartSubject || hasFlowchartKeywords;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `flowchart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new FlowchartGenerator();
