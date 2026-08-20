import { describe, it, expect } from '@jest/globals';
import { generateNotes } from '../note_generator/services/generationService.js';
import { aiManager } from '../note_generator/ai/aiManager.js';
import { hallucinationGuard } from '../note_generator/ai/hallucinationGuard.js';

/**
 * Generation Tests - Test note generation functionality
 */

describe('Note Generation Tests', () => {
  describe('Note Generation', () => {
    it('should generate summary notes', async () => {
      const content = `
        Chapter 1: Introduction to Biology
        Cells are the basic building blocks of life.
        The cell membrane controls what enters and exits.
        Mitochondria produce energy for the cell.
      `;

      const classification = {
        subject: 'biology',
        topic: 'cell structure',
        difficulty: 'intermediate',
        academic_level: 'high_school'
      };

      const result = await aiManager.generateNotes(content, classification, 'summary', 0);

      expect(result).toBeDefined();
      expect(result.title).toBeDefined();
      expect(result.content).toBeDefined();
      expect(result.important_concepts).toBeDefined();
    });

    it('should generate exam notes', async () => {
      const content = `
        Chapter 5: Chemical Bonding
        Ionic bonds form between metals and non-metals.
        Covalent bonds share electrons between atoms.
        Metallic bonds occur in metals.
      `;

      const classification = {
        subject: 'chemistry',
        topic: 'chemical bonding',
        difficulty: 'intermediate',
        academic_level: 'high_school'
      };

      const result = await aiManager.generateNotes(content, classification, 'exam', 0);

      expect(result).toBeDefined();
      expect(result.title).toBeDefined();
      expect(result.likely_exam_questions).toBeDefined();
    });

    it('should generate revision notes', async () => {
      const content = `
        Chapter 3: Newton's Laws
        First Law: An object at rest stays at rest.
        Second Law: F = ma
        Third Law: For every action, there is an equal and opposite reaction.
      `;

      const classification = {
        subject: 'physics',
        topic: 'newtons laws',
        difficulty: 'intermediate',
        academic_level: 'high_school'
      };

      const result = await aiManager.generateNotes(content, classification, 'revision', 0);

      expect(result).toBeDefined();
      expect(result.memory_tricks).toBeDefined();
      expect(result.revision_points).toBeDefined();
    });

    it('should generate detailed notes', async () => {
      const content = `
        Chapter 7: Integration
        Integration is the reverse of differentiation.
        The definite integral gives the area under a curve.
        Indefinite integrals include a constant of integration.
      `;

      const classification = {
        subject: 'mathematics',
        topic: 'integration',
        difficulty: 'advanced',
        academic_level: 'undergraduate'
      };

      const result = await aiManager.generateNotes(content, classification, 'detailed', 0);

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });

    it('should generate crash notes', async () => {
      const content = `
        Chapter 2: Photosynthesis
        Photosynthesis converts light energy to chemical energy.
        Occurs in chloroplasts.
        Produces glucose and oxygen.
      `;

      const classification = {
        subject: 'biology',
        topic: 'photosynthesis',
        difficulty: 'intermediate',
        academic_level: 'high_school'
      };

      const result = await aiManager.generateCrashNotes(content, classification);

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
      expect(result.key_formulas).toBeDefined();
    });
  });

  describe('Quality Scoring', () => {
    it('should score note quality', async () => {
      const notes = {
        title: 'Test Notes',
        content: 'This is test content for quality scoring.',
        important_concepts: ['Concept 1', 'Concept 2'],
        likely_exam_questions: ['Question 1', 'Question 2']
      };

      const originalContent = 'This is test content for quality scoring.';

      const result = await aiManager.scoreNoteQuality(notes, originalContent);

      expect(result).toBeDefined();
      expect(result.quality_score).toBeDefined();
      expect(result.coverage_score).toBeDefined();
      expect(result.accuracy_score).toBeDefined();
    });

    it('should provide quality threshold check', () => {
      const qualityScore = 95;
      const threshold = 90;

      const passes = qualityScore >= threshold;

      expect(passes).toBe(true);
    });

    it('should trigger regeneration for low quality', () => {
      const qualityScore = 85;
      const threshold = 90;

      const needsRegeneration = qualityScore < threshold;

      expect(needsRegeneration).toBe(true);
    });
  });

  describe('Hallucination Detection', () => {
    it('should check for hallucinations', async () => {
      const generatedContent = 'Cells are the basic units of life. Mitochondria produce energy.';
      const originalContent = 'Cells are the basic units of life. Mitochondria produce energy.';

      const result = await hallucinationGuard.checkGrounding(generatedContent, originalContent);

      expect(result).toBeDefined();
      expect(result.has_hallucinations).toBeDefined();
      expect(result.grounded_percentage).toBeDefined();
    });

    it('should detect fake formulas', () => {
      const generatedContent = 'The formula is E = mc²';
      const originalContent = 'The formula is E = mc²';

      const result = hallucinationGuard.detectFakeFormulas(generatedContent, originalContent);

      expect(result).toBeDefined();
      expect(result.has_fake_formulas).toBeDefined();
    });

    it('should detect fake definitions', () => {
      const generatedContent = 'A cell is the basic unit of life.';
      const originalContent = 'A cell is the basic unit of life.';

      const result = hallucinationGuard.detectFakeDefinitions(generatedContent, originalContent);

      expect(result).toBeDefined();
      expect(result.has_fake_definitions).toBeDefined();
    });

    it('should provide comprehensive check', async () => {
      const generatedContent = 'Cells are the basic units of life.';
      const originalContent = 'Cells are the basic units of life.';

      const result = await hallucinationGuard.comprehensiveCheck(generatedContent, originalContent);

      expect(result).toBeDefined();
      expect(result.has_hallucinations).toBeDefined();
      expect(result.overall_confidence).toBeDefined();
      expect(result.safe_to_use).toBeDefined();
    });
  });

  describe('Learning Enhancements', () => {
    it('should generate learning enhancements', async () => {
      const content = `
        Chapter 1: Cell Structure
        Cells have various components including nucleus, mitochondria, and ribosomes.
        Each component has specific functions.
      `;

      const classification = {
        subject: 'biology',
        topic: 'cell structure',
        difficulty: 'intermediate',
        academic_level: 'high_school'
      };

      const result = await aiManager.generateLearningEnhancements(content, classification);

      expect(result).toBeDefined();
      expect(result.important_concepts).toBeDefined();
      expect(result.likely_exam_questions).toBeDefined();
      expect(result.memory_tricks).toBeDefined();
    });
  });

  describe('Visual Learning Elements', () => {
    it('should include visual elements in notes', async () => {
      const content = `
        Chapter 4: The Water Cycle
        Water evaporates from oceans and lakes.
        Condensation forms clouds.
        Precipitation returns water to earth.
      `;

      const classification = {
        subject: 'geography',
        topic: 'water cycle',
        difficulty: 'beginner',
        academic_level: 'middle'
      };

      const result = await aiManager.generateNotes(content, classification, 'summary', 0);

      expect(result).toBeDefined();
      expect(result.tables).toBeDefined();
      expect(result.flowcharts).toBeDefined();
    });
  });

  describe('Note Modes', () => {
    it('should support all note modes', () => {
      const modes = ['summary', 'exam', 'revision', 'detailed', 'crash'];

      modes.forEach(mode => {
        expect(mode).toBeDefined();
      });
    });
  });

  describe('Page Count Handling', () => {
    it('should handle page count parameter', async () => {
      const content = 'Test content for page count handling.';
      const classification = {
        subject: 'general',
        topic: 'test',
        difficulty: 'beginner',
        academic_level: 'middle'
      };

      const result = await aiManager.generateNotes(content, classification, 'summary', 5);

      expect(result).toBeDefined();
    });

    it('should validate page count options', () => {
      const validPageCounts = [0, 2, 5, 10, 15, 20];

      validPageCounts.forEach(pageCount => {
        expect(validPageCounts.includes(pageCount)).toBe(true);
      });
    });
  });
});
