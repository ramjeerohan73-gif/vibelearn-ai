import conceptExtractor from './conceptExtractor.js';

/**
 * Knowledge Graph - Creates relationship mapping between concepts
 */
export class KnowledgeGraph {
  constructor() {
    this.nodes = [];
    this.edges = [];
    this.concepts = new Set();
    this.relationships = new Set();
  }

  /**
   * Build knowledge graph from extracted concepts and relationships
   */
  build(extractedData) {
    this.reset();

    // Add concepts as nodes
    if (extractedData.concepts) {
      extractedData.concepts.forEach((concept, index) => {
        this.addNode({
          id: `concept_${index}`,
          label: concept,
          type: 'concept',
          description: ''
        });
        this.concepts.add(concept);
      });
    }

    // Add relationships as edges
    if (extractedData.relationships) {
      extractedData.relationships.forEach((rel, index) => {
        const sourceId = this.findNodeId(rel.source);
        const targetId = this.findNodeId(rel.target);

        if (sourceId && targetId) {
          this.addEdge({
            id: `edge_${index}`,
            source: sourceId,
            target: targetId,
            relationship: rel.relationship
          });
          this.relationships.add(rel.relationship);
        }
      });
    }

    // Add definitions as nodes
    if (extractedData.definitions) {
      extractedData.definitions.forEach((def, index) => {
        const nodeId = this.findNodeId(def.term);
        if (nodeId) {
          this.updateNode(nodeId, { description: def.definition });
        } else {
          this.addNode({
            id: `def_${index}`,
            label: def.term,
            type: 'definition',
            description: def.definition
          });
        }
      });
    }

    return this.getGraph();
  }

  /**
   * Add a node to the graph
   */
  addNode(node) {
    if (!this.nodes.find(n => n.id === node.id)) {
      this.nodes.push(node);
    }
  }

  /**
   * Add an edge to the graph
   */
  addEdge(edge) {
    if (!this.edges.find(e => e.id === edge.id)) {
      this.edges.push(edge);
    }
  }

  /**
   * Update a node
   */
  updateNode(nodeId, updates) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      Object.assign(node, updates);
    }
  }

  /**
   * Find node ID by label
   */
  findNodeId(label) {
    const node = this.nodes.find(n => 
      n.label.toLowerCase() === label.toLowerCase()
    );
    return node ? node.id : null;
  }

  /**
   * Reset the graph
   */
  reset() {
    this.nodes = [];
    this.edges = [];
    this.concepts = new Set();
    this.relationships = new Set();
  }

  /**
   * Get the complete graph
   */
  getGraph() {
    return {
      nodes: this.nodes,
      edges: this.edges,
      concepts: Array.from(this.concepts),
      relationships: Array.from(this.relationships),
      semantic_map: this.buildSemanticMap()
    };
  }

  /**
   * Build semantic map
   */
  buildSemanticMap() {
    const map = {
      main_concepts: [],
      sub_concepts: [],
      definitions: [],
      formulas: [],
      examples: []
    };

    this.nodes.forEach(node => {
      switch (node.type) {
        case 'concept':
          if (node.description) {
            map.sub_concepts.push(node.label);
          } else {
            map.main_concepts.push(node.label);
          }
          break;
        case 'definition':
          map.definitions.push({
            term: node.label,
            definition: node.description
          });
          break;
      }
    });

    return map;
  }

  /**
   * Get graph statistics
   */
  getStatistics() {
    return {
      total_nodes: this.nodes.length,
      total_edges: this.edges.length,
      total_concepts: this.concepts.size,
      total_relationships: this.relationships.size,
      node_types: this.getNodeTypeDistribution(),
      edge_types: this.getEdgeTypeDistribution()
    };
  }

  /**
   * Get node type distribution
   */
  getNodeTypeDistribution() {
    const distribution = {};
    this.nodes.forEach(node => {
      distribution[node.type] = (distribution[node.type] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Get edge type distribution
   */
  getEdgeTypeDistribution() {
    const distribution = {};
    this.edges.forEach(edge => {
      distribution[edge.relationship] = (distribution[edge.relationship] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Find connected components
   */
  findConnectedComponents() {
    const visited = new Set();
    const components = [];

    this.nodes.forEach(node => {
      if (!visited.has(node.id)) {
        const component = this.dfs(node.id, visited);
        if (component.length > 0) {
          components.push(component);
        }
      }
    });

    return components;
  }

  /**
   * Depth-first search for connected components
   */
  dfs(nodeId, visited) {
    const component = [];
    const stack = [nodeId];

    while (stack.length > 0) {
      const current = stack.pop();
      
      if (!visited.has(current)) {
        visited.add(current);
        component.push(current);

        // Find neighbors
        const neighbors = this.edges
          .filter(e => e.source === current || e.target === current)
          .map(e => e.source === current ? e.target : e.source);

        neighbors.forEach(neighbor => {
          if (!visited.has(neighbor)) {
            stack.push(neighbor);
          }
        });
      }
    }

    return component;
  }

  /**
   * Find shortest path between two nodes
   */
  findShortestPath(sourceId, targetId) {
    const visited = new Set();
    const queue = [[sourceId, []]];

    while (queue.length > 0) {
      const [current, path] = queue.shift();

      if (current === targetId) {
        return [...path, current];
      }

      if (!visited.has(current)) {
        visited.add(current);

        const neighbors = this.edges
          .filter(e => e.source === current || e.target === current)
          .map(e => e.source === current ? e.target : e.source);

        neighbors.forEach(neighbor => {
          if (!visited.has(neighbor)) {
            queue.push([neighbor, [...path, current]]);
          }
        });
      }
    }

    return null; // No path found
  }

  /**
   * Export graph to JSON
   */
  toJSON() {
    return JSON.stringify(this.getGraph(), null, 2);
  }

  /**
   * Import graph from JSON
   */
  fromJSON(json) {
    const data = JSON.parse(json);
    this.nodes = data.nodes || [];
    this.edges = data.edges || [];
    this.concepts = new Set(data.concepts || []);
    this.relationships = new Set(data.relationships || []);
  }

  /**
   * Visualize graph (returns data for visualization libraries)
   */
  getVisualizationData(format = 'd3') {
    switch (format) {
      case 'd3':
        return this.getD3Format();
      case 'cytoscape':
        return this.getCytoscapeFormat();
      case 'vis':
        return this.getVisFormat();
      default:
        return this.getGraph();
    }
  }

  /**
   * Get D3.js format
   */
  getD3Format() {
    return {
      nodes: this.nodes.map(n => ({
        id: n.id,
        label: n.label,
        group: n.type
      })),
      links: this.edges.map(e => ({
        source: e.source,
        target: e.target,
        label: e.relationship
      }))
    };
  }

  /**
   * Get Cytoscape.js format
   */
  getCytoscapeFormat() {
    const elements = {
      nodes: this.nodes.map(n => ({
        data: { id: n.id, label: n.label, type: n.type }
      })),
      edges: this.edges.map(e => ({
        data: { 
          source: e.source, 
          target: e.target, 
          label: e.relationship 
        }
      }))
    };
    return elements;
  }

  /**
   * Get Vis.js format
   */
  getVisFormat() {
    return {
      nodes: this.nodes.map(n => ({
        id: n.id,
        label: n.label,
        group: n.type,
        title: n.description || ''
      })),
      edges: this.edges.map(e => ({
        from: e.source,
        to: e.target,
        label: e.relationship
      }))
    };
  }
}

export default new KnowledgeGraph();
