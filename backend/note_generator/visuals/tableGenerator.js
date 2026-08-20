/**
 * Table Generator - Creates tables for comparison and data presentation
 */
export class TableGenerator {
  constructor() {
    this.tableTypes = {
      comparison: {
        subjects: ['biology', 'chemistry', 'physics', 'economics'],
        keywords: ['compare', 'contrast', 'difference', 'similar', 'versus', 'vs']
      },
      data: {
        subjects: ['mathematics', 'physics', 'chemistry', 'computer science'],
        keywords: ['data', 'values', 'measurements', 'statistics', 'results']
      },
      classification: {
        subjects: ['biology', 'chemistry', 'geography'],
        keywords: ['classify', 'category', 'type', 'kind', 'group']
      },
      process: {
        subjects: ['biology', 'chemistry', 'physics'],
        keywords: ['process', 'procedure', 'steps', 'stages', 'phases']
      }
    };
  }

  /**
   * Generate table based on content type
   */
  generateTable(content, subject) {
    const tableType = this.detectTableType(content, subject);
    
    switch (tableType) {
      case 'comparison':
        return this.generateComparisonTable(content);
      case 'data':
        return this.generateDataTable(content);
      case 'classification':
        return this.generateClassificationTable(content);
      case 'process':
        return this.generateProcessTable(content);
      default:
        return this.generateGenericTable(content);
    }
  }

  /**
   * Detect appropriate table type
   */
  detectTableType(content, subject) {
    const lowerContent = content.toLowerCase();
    
    for (const [type, config] of Object.entries(this.tableTypes)) {
      const hasSubject = config.subjects.includes(subject.toLowerCase());
      const hasKeywords = config.keywords.some(keyword => lowerContent.includes(keyword));
      
      if (hasSubject || hasKeywords) {
        return type;
      }
    }
    
    return 'generic';
  }

  /**
   * Generate comparison table
   */
  generateComparisonTable(content) {
    const items = this.extractComparableItems(content);
    
    if (items.length === 0) {
      return this.generateGenericTable(content);
    }

    const table = {
      id: this.generateId(),
      type: 'comparison',
      title: 'Comparison Table',
      headers: ['Feature', items[0].item1, items[0].item2],
      rows: this.buildComparisonRows(items),
      metadata: {
        rowCount: items.length,
        generatedAt: new Date().toISOString()
      }
    };

    return table;
  }

  /**
   * Extract comparable items
   */
  extractComparableItems(content) {
    const lines = content.split('\n');
    const items = [];
    const comparisonKeywords = ['versus', 'vs', 'compared to', 'unlike', 'similar to'];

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
    const criteriaKeywords = ['price', 'size', 'color', 'function', 'purpose', 'advantage', 'disadvantage', 'feature'];
    const found = [];

    criteriaKeywords.forEach(keyword => {
      if (text.toLowerCase().includes(keyword)) {
        found.push(keyword);
      }
    });

    return found;
  }

  /**
   * Build comparison table rows
   */
  buildComparisonRows(items) {
    const criteria = ['Feature', 'Description', 'Advantages', 'Disadvantages'];
    const rows = [];

    criteria.forEach(criterion => {
      const row = [criterion];
      
      items.forEach(item => {
        row.push(this.generateCellContent(criterion, item));
      });

      rows.push(row);
    });

    return rows;
  }

  /**
   * Generate cell content for comparison
   */
  generateCellContent(criterion, item) {
    const templates = {
      'Feature': `${item.item1} feature`,
      'Description': `Description of ${item.item1}`,
      'Advantages': `Advantages of ${item.item1}`,
      'Disadvantages': `Disadvantages of ${item.item1}`
    };

    return templates[criterion] || 'N/A';
  }

  /**
   * Generate data table
   */
  generateDataTable(content) {
    const data = this.extractData(content);
    
    if (data.length === 0) {
      return this.generateGenericTable(content);
    }

    const table = {
      id: this.generateId(),
      type: 'data',
      title: 'Data Table',
      headers: data[0].keys,
      rows: data.map(d => d.values),
      metadata: {
        rowCount: data.length,
        generatedAt: new Date().toISOString()
      }
    };

    return table;
  }

  /**
   * Extract data from content
   */
  extractData(content) {
    const lines = content.split('\n');
    const data = [];
    const dataPattern = /(.+?)[:\|](.+)/;

    lines.forEach(line => {
      const trimmed = line.trim();
      const match = trimmed.match(dataPattern);
      
      if (match) {
        data.push({
          keys: match[1].trim(),
          values: match[2].trim()
        });
      }
    });

    return data.slice(0, 10);
  }

  /**
   * Generate classification table
   */
  generateClassificationTable(content) {
    const categories = this.extractCategories(content);
    
    if (categories.length === 0) {
      return this.generateGenericTable(content);
    }

    const table = {
      id: this.generateId(),
      type: 'classification',
      title: 'Classification Table',
      headers: ['Category', 'Items', 'Characteristics'],
      rows: categories.map(cat => [
        cat.name,
        cat.items.join(', '),
        cat.characteristics.join(', ')
      ]),
      metadata: {
        rowCount: categories.length,
        generatedAt: new Date().toISOString()
      }
    };

    return table;
  }

  /**
   * Extract categories
   */
  extractCategories(content) {
    const lines = content.split('\n');
    const categories = [];
    const categoryKeywords = ['type', 'kind', 'class', 'group', 'category'];

    lines.forEach(line => {
      const trimmed = line.trim();
      const hasCategory = categoryKeywords.some(keyword => 
        trimmed.toLowerCase().includes(keyword)
      );

      if (hasCategory || /^[A-Z]/.test(trimmed)) {
        const parts = trimmed.split(/[:\-]/);
        if (parts.length >= 2) {
          categories.push({
            name: parts[0].trim(),
            items: [parts[1].trim()],
            characteristics: this.extractCharacteristics(trimmed)
          });
        }
      }
    });

    return categories.slice(0, 5);
  }

  /**
   * Extract characteristics
   */
  extractCharacteristics(text) {
    const characteristicKeywords = ['small', 'large', 'fast', 'slow', 'simple', 'complex', 'basic', 'advanced'];
    const found = [];

    characteristicKeywords.forEach(keyword => {
      if (text.toLowerCase().includes(keyword)) {
        found.push(keyword);
      }
    });

    return found;
  }

  /**
   * Generate process table
   */
  generateProcessTable(content) {
    const steps = this.extractProcessSteps(content);
    
    if (steps.length === 0) {
      return this.generateGenericTable(content);
    }

    const table = {
      id: this.generateId(),
      type: 'process',
      title: 'Process Table',
      headers: ['Step', 'Description', 'Input', 'Output', 'Time'],
      rows: steps.map((step, index) => [
        index + 1,
        step.description,
        step.input || 'N/A',
        step.output || 'N/A',
        step.time || 'N/A'
      ]),
      metadata: {
        rowCount: steps.length,
        generatedAt: new Date().toISOString()
      }
    };

    return table;
  }

  /**
   * Extract process steps
   */
  extractProcessSteps(content) {
    const lines = content.split('\n');
    const steps = [];
    const stepKeywords = ['step', 'phase', 'stage', 'process'];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      const hasStep = stepKeywords.some(keyword => 
        trimmed.toLowerCase().includes(keyword)
      );

      if (hasStep || /^\d+\./.test(trimmed)) {
        steps.push({
          description: trimmed.replace(/^\d+\.\s*/, ''),
          input: this.extractInput(trimmed),
          output: this.extractOutput(trimmed),
          time: this.extractTime(trimmed)
        });
      }
    });

    return steps.slice(0, 8);
  }

  /**
   * Extract input from step
   */
  extractInput(text) {
    const inputPattern = /input[:\s]+([^.]+)/i;
    const match = text.match(inputPattern);
    return match ? match[1].trim() : null;
  }

  /**
   * Extract output from step
   */
  extractOutput(text) {
    const outputPattern = /output[:\s]+([^.]+)/i;
    const match = text.match(outputPattern);
    return match ? match[1].trim() : null;
  }

  /**
   * Extract time from step
   */
  extractTime(text) {
    const timePattern = /(?:time|duration)[:\s]+([^.]+)/i;
    const match = text.match(timePattern);
    return match ? match[1].trim() : null;
  }

  /**
   * Generate generic table
   */
  generateGenericTable(content) {
    const lines = content.split('\n').filter(line => line.trim().length > 0);
    
    const table = {
      id: this.generateId(),
      type: 'generic',
      title: 'Content Table',
      headers: ['Line', 'Content'],
      rows: lines.slice(0, 10).map((line, index) => [
        index + 1,
        line.trim()
      ]),
      metadata: {
        rowCount: lines.length,
        generatedAt: new Date().toISOString()
      }
    };

    return table;
  }

  /**
   * Convert table to different formats
   */
  convertToFormat(table, format) {
    switch (format) {
      case 'markdown':
        return this.toMarkdown(table);
      case 'html':
        return this.toHTML(table);
      case 'csv':
        return this.toCSV(table);
      case 'json':
        return JSON.stringify(table, null, 2);
      default:
        return table;
    }
  }

  /**
   * Convert to Markdown format
   */
  toMarkdown(table) {
    let markdown = `### ${table.title}\n\n`;
    markdown += '| ' + table.headers.join(' | ') + ' |\n';
    markdown += '| ' + table.headers.map(() => '---').join(' | ') + ' |\n';
    
    table.rows.forEach(row => {
      markdown += '| ' + row.join(' | ') + ' |\n';
    });

    return markdown;
  }

  /**
   * Convert to HTML format
   */
  toHTML(table) {
    let html = `<h3>${table.title}</h3>\n`;
    html += '<table border="1">\n';
    html += '<thead>\n';
    html += '<tr>\n';
    table.headers.forEach(header => {
      html += `  <th>${header}</th>\n`;
    });
    html += '</tr>\n';
    html += '</thead>\n';
    html += '<tbody>\n';
    
    table.rows.forEach(row => {
      html += '<tr>\n';
      row.forEach(cell => {
        html += `  <td>${cell}</td>\n`;
      });
      html += '</tr>\n';
    });

    html += '</tbody>\n';
    html += '</table>';
    return html;
  }

  /**
   * Convert to CSV format
   */
  toCSV(table) {
    let csv = table.headers.join(',') + '\n';
    
    table.rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    return csv;
  }

  /**
   * Determine if table should be generated
   */
  shouldGenerate(subject, content) {
    const tableSubjects = Object.values(this.tableTypes).flatMap(config => config.subjects);
    const tableKeywords = Object.values(this.tableTypes).flatMap(config => config.keywords);
    
    const lowerContent = content.toLowerCase();
    
    const hasTableSubject = tableSubjects.includes(subject.toLowerCase());
    const hasTableKeywords = tableKeywords.some(keyword => lowerContent.includes(keyword));
    
    return hasTableSubject || hasTableKeywords;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return `table_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new TableGenerator();
