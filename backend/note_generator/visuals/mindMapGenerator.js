import knowledgeGraph from '../intelligence/knowledgeGraph.js';

/**
 * Mind Map Generator - Creates visual mind maps from concepts
 */
export class MindMapGenerator {
  constructor() {
    this.subjectTemplates = {
      biology: {
        structure: 'hierarchical',
        centralConcept: 'Main Biological Process',
        branches: ['Structure', 'Function', 'Process', 'Relationship']
      },
      physics: {
        structure: 'network',
        centralConcept: 'Physical Law',
        branches: ['Variables', 'Equations', 'Applications', 'Limitations']
      },
      chemistry: {
        structure: 'radial',
        centralConcept: 'Chemical Concept',
        branches: ['Properties', 'Reactions', 'Applications', 'Safety']
      },
      mathematics: {
        structure: 'tree',
        centralConcept: 'Mathematical Concept',
        branches: ['Definition', 'Formula', 'Proof', 'Applications']
      },
      history: {
        structure: 'timeline',
        centralConcept: 'Historical Event',
        branches: ['Causes', 'Events', 'Consequences', 'Significance']
      },
      default: {
        structure: 'hierarchical',
        centralConcept: 'Main Concept',
        branches: ['Definition', 'Key Points', 'Examples', 'Applications']
      }
    };
  }

  /**
   * Generate mind map from concepts
   */
  generateMindMap(concepts, subject = 'default') {
    const template = this.subjectTemplates[subject] || this.subjectTemplates.default;
    
    const mindMap = {
      id: this.generateId(),
      structure: template.structure,
      centralNode: {
        id: 'central',
        label: template.centralConcept,
        type: 'central',
        children: []
      },
      branches: [],
      metadata: {
        subject: subject,
        conceptCount: concepts.length,
        generatedAt: new Date().toISOString()
      }
    };

    // Add concepts as branches
    concepts.forEach((concept, index) => {
      const branch = this.createBranch(concept, index, template.branches);
      mindMap.centralNode.children.push(branch);
      mindMap.branches.push(branch);
    });

    return mindMap;
  }

  /**
   * Create a branch for the mind map
   */
  createBranch(concept, index, branchTypes) {
    const branchType = branchTypes[index % branchTypes.length];
    
    return {
      id: `branch_${index}`,
      label: typeof concept === 'string' ? concept : concept,
      type: branchType,
      children: this.generateSubNodes(branchType, index)
    };
  }

  /**
   * Generate sub-nodes for a branch
   */
  generateSubNodes(branchType, index) {
    const subNodes = {
      'Definition': [
        { id: `sub_${index}_1`, label: 'What it is', type: 'definition' },
        { id: `sub_${index}_2`, label: 'Key characteristics', type: 'characteristic' }
      ],
      'Key Points': [
        { id: `sub_${index}_1`, label: 'Main point 1', type: 'point' },
        { id: `sub_${index}_2`, label: 'Main point 2', type: 'point' },
        { id: `sub_${index}_3`, label: 'Main point 3', type: 'point' }
      ],
      'Examples': [
        { id: `sub_${index}_1`, label: 'Example 1', type: 'example' },
        { id: `sub_${index}_2`, label: 'Example 2', type: 'example' }
      ],
      'Applications': [
        { id: `sub_${index}_1`, label: 'Use case 1', type: 'application' },
        { id: `sub_${index}_2`, label: 'Use case 2', type: 'application' }
      ],
      'Structure': [
        { id: `sub_${index}_1`, label: 'Components', type: 'component' },
        { id: `sub_${index}_2`, label: 'Organization', type: 'organization' }
      ],
      'Function': [
        { id: `sub_${index}_1`, label: 'Purpose', type: 'purpose' },
        { id: `sub_${index}_2`, label: 'Mechanism', type: 'mechanism' }
      ],
      'Process': [
        { id: `sub_${index}_1`, label: 'Step 1', type: 'step' },
        { id: `sub_${index}_2`, label: 'Step 2', type: 'step' }
      ],
      'Relationship': [
        { id: `sub_${index}_1`, label: 'Related to', type: 'relation' },
        { id: `sub_${index}_2`, label: 'Depends on', type: 'dependency' }
      ],
      'Variables': [
        { id: `sub_${index}_1`, label: 'Input', type: 'variable' },
        { id: `sub_${index}_2`, label: 'Output', type: 'variable' }
      ],
      'Equations': [
        { id: `sub_${index}_1`, label: 'Formula', type: 'formula' },
        { id: `sub_${index}_2`, label: 'Derivation', type: 'derivation' }
      ],
      'Properties': [
        { id: `sub_${index}_1`, label: 'Physical', type: 'property' },
        { id: `sub_${index}_2`, label: 'Chemical', type: 'property' }
      ],
      'Reactions': [
        { id: `sub_${index}_1`, label: 'Type', type: 'reaction' },
        { id: `sub_${index}_2`, label: 'Conditions', type: 'condition' }
      ],
      'Causes': [
        { id: `sub_${index}_1`, label: 'Immediate cause', type: 'cause' },
        { id: `sub_${index}_2`, label: 'Underlying cause', type: 'cause' }
      ],
      'Events': [
        { id: `sub_${index}_1`, label: 'Event 1', type: 'event' },
        { id: `sub_${index}_2`, label: 'Event 2', type: 'event' }
      ],
      'Consequences': [
        { id: `sub_${index}_1`, label: 'Short-term', type: 'consequence' },
        { id: `sub_${index}_2`, label: 'Long-term', type: 'consequence' }
      ],
      'Significance': [
        { id: `sub_${index}_1`, label: 'Historical impact', type: 'impact' },
        { id: `sub_${index}_2`, label: 'Modern relevance', type: 'relevance' }
      ],
      'Proof': [
        { id: `sub_${index}_1`, label: 'Theorem', type: 'theorem' },
        { id: `sub_${index}_2`, label: 'Logic', type: 'logic' }
      ]
    };

    return subNodes[branchType] || subNodes['Key Points'];
  }

  /**
   * Generate mind map from knowledge graph
   */
  generateFromKnowledgeGraph(graphData) {
    const mindMap = {
      id: this.generateId(),
      structure: 'network',
      centralNode: {
        id: 'central',
        label: graphData.concepts[0] || 'Central Concept',
        type: 'central',
        children: []
      },
      branches: [],
      metadata: {
        source: 'knowledge_graph',
        nodeCount: graphData.nodes?.length || 0,
        edgeCount: graphData.edges?.length || 0,
        generatedAt: new Date().toISOString()
      }
    };

    // Use knowledge graph nodes to create branches
    if (graphData.nodes) {
      graphData.nodes.slice(1, 10).forEach((node, index) => {
        const branch = {
          id: `branch_${index}`,
          label: node.label,
          type: node.type || 'concept',
          children: [],
          description: node.description || ''
        };
        mindMap.centralNode.children.push(branch);
        mindMap.branches.push(branch);
      });
    }

    return mindMap;
  }

  /**
   * Convert mind map to different formats
   */
  convertToFormat(mindMap, format) {
    switch (format) {
      case 'mermaid':
        return this.toMermaid(mindMap);
      case 'json':
        return JSON.stringify(mindMap, null, 2);
      case 'dot':
        return this.toDot(mindMap);
      case 'html':
        return this.toHTML(mindMap);
      default:
        return mindMap;
    }
  }

  /**
   * Convert to Mermaid format
   */
  toMermaid(mindMap) {
    let mermaid = `mindmap\n  root((${mindMap.centralNode.label}))\n`;
    
    mindMap.centralNode.children.forEach(branch => {
      mermaid += `    ${branch.label}\n`;
      branch.children.forEach(child => {
        mermaid += `      ${child.label}\n`;
      });
    });

    return mermaid;
  }

  /**
   * Convert to DOT format (Graphviz)
   */
  toDot(mindMap) {
    let dot = 'digraph mindmap {\n';
    dot += '  rankdir=LR;\n';
    dot += `  "${mindMap.centralNode.id}" [label="${mindMap.centralNode.label}", shape=box];\n`;
    
    mindMap.centralNode.children.forEach(branch => {
      dot += `  "${mindMap.centralNode.id}" -> "${branch.id}" [label="${branch.type}"];\n`;
      dot += `  "${branch.id}" [label="${branch.label}"];\n`;
      
      branch.children.forEach(child => {
        dot += `  "${branch.id}" -> "${child.id}" [label="${child.type}"];\n`;
        dot += `  "${child.id}" [label="${child.label}"];\n`;
      });
    });

    dot += '}';
    return dot;
  }

  /**
   * Convert to HTML format
   */
  toHTML(mindMap) {
    let html = '<div class="mindmap">\n';
    html += `  <div class="central-node">${mindMap.centralNode.label}</div>\n`;
    html += '  <div class="branches">\n';
    
    mindMap.centralNode.children.forEach(branch => {
      html += `    <div class="branch">\n`;
      html += `      <div class="branch-label">${branch.label}</div>\n`;
      html += '      <div class="sub-nodes">\n';
      
      branch.children.forEach(child => {
        html += `        <div class="sub-node">${child.label}</div>\n`;
      });
      
      html += '      </div>\n';
      html += '    </div>\n';
    });

    html += '  </div>\n';
    html += '</div>';
    return html;
  }

  /**
   * Determine if visual explanation improves understanding
   */
  shouldGenerateVisual(subject, content) {
    const visualSubjects = ['biology', 'physics', 'chemistry', 'geography', 'history'];
    const visualKeywords = ['process', 'cycle', 'relationship', 'structure', 'hierarchy', 'timeline', 'flow'];
    
    const lowerContent = content.toLowerCase();
    
    const hasVisualSubject = visualSubjects.includes(subject.toLowerCase());
    const hasVisualKeywords = visualKeywords.some(keyword => lowerContent.includes(keyword));
    
    return hasVisualSubject || hasVisualKeywords;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `mindmap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new MindMapGenerator();
