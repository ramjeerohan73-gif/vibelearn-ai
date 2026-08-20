import { describe, it, expect } from '@jest/globals';
import { aiManager } from '../note_generator/ai/aiManager.js';
import { validateEducationalContent } from '../note_generator/services/validationService.js';

/**
 * Validation Tests - Test content validation functionality
 */

describe('Content Validation Tests', () => {
  describe('Educational Content Detection', () => {
    it('should detect educational content', async () => {
      const educationalText = `
        Chapter 1: Introduction to Biology
        Cells are the basic building blocks of life.
        The cell membrane controls what enters and exits the cell.
        Mitochondria are the powerhouses of the cell.
      `;

      const result = await aiManager.validateEducationalContent(educationalText, 'biology_chapter.pdf');

      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
      expect(result.student_material_score).toBeGreaterThan(70);
    });

    it('should reject non-educational content', async () => {
      const nonEducationalText = `
        Hey everyone! Check out this funny meme I found.
        It's so hilarious lol
        #funny #memes #viral
      `;

      const result = await aiManager.validateEducationalContent(nonEducationalText, 'meme.jpg');

      expect(result).toBeDefined();
      expect(result.valid).toBe(false);
      expect(result.student_material_score).toBeLessThan(70);
    });

    it('should detect lecture material', async () => {
      const lectureText = `
        Lecture 5: Photosynthesis
        Today we will learn about the process of photosynthesis.
        Photosynthesis occurs in the chloroplasts of plant cells.
        The equation is: 6CO2 + 6H2O + light → C6H12O6 + 6O2
      `;

      const result = await aiManager.validateEducationalContent(lectureText, 'lecture5.pdf');

      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
      expect(result.content_type).toBe('lecture');
    });

    it('should detect textbook content', async () {
      const textbookText = `
        Chapter 3: Chemical Bonding
        3.1 Ionic Bonds
        Ionic bonds form between metals and non-metals.
        Electrons are transferred from one atom to another.
      `;

      const result = await aiManager.validateEducationalContent(textbookText, 'chemistry_textbook.pdf');

      expect(result).toBeDefined();
      expect(result.valid).toBe(true);
    });
  });

  describe('Subject Detection', () => {
    it('should detect biology content', async () => {
      const biologyText = `
        The cell is the basic unit of life.
        DNA contains genetic information.
        Proteins are synthesized in ribosomes.
      `;

      const result = await aiManager.classifyLectureContent(biologyText);

      expect(result).toBeDefined();
      expect(result.subject).toBe('biology');
    });

    it('should detect physics content', async () => {
      const physicsText = `
        Force equals mass times acceleration (F = ma).
        Energy is conserved in closed systems.
        Velocity is the rate of change of displacement.
      `;

      const result = await aiManager.classifyLectureContent(physicsText);

      expect(result).toBeDefined();
      expect(result.subject).toBe('physics');
    });

    it('should detect mathematics content', async () => {
      const mathText = `
        The derivative of x² is 2x.
        Integration finds the area under a curve.
        The Pythagorean theorem states a² + b² = c².
      `;

      const result = await aiManager.classifyLectureContent(mathText);

      expect(result).toBeDefined();
      expect(result.subject).toBe('mathematics');
    });
  });

  describe('Academic Level Detection', () => {
    it('should detect high school level content', async () => {
      const highSchoolText = `
        This is an introduction to algebra.
        We will learn about variables and equations.
        This is suitable for students in grades 9-12.
      `;

      const result = await aiManager.classifyLectureContent(highSchoolText);

      expect(result).toBeDefined();
      expect(result.academic_level).toBe('high_school');
    });

    it('should detect undergraduate level content', async () {
      const undergradText = `
        Advanced calculus for university students.
        Topics include multivariable calculus and differential equations.
        This course is part of the mathematics major curriculum.
      `;

      const result = await aiManager.classifyLectureContent(undergradText);

      expect(result).toBeDefined();
      expect(result.academic_level).toBe('undergraduate');
    });
  });

  describe('Question Detection', () => {
    it('should detect MCQs', async () => {
      const mcqText = `
        1. What is the powerhouse of the cell?
        a) Nucleus
        b) Mitochondria
        c) Ribosome
        d) Golgi body
      `;

      const result = await aiManager.detectQuestions(mcqText);

      expect(result).toBeDefined();
      expect(result.mcq_count).toBeGreaterThan(0);
    });

    it('should detect short questions', async () => {
      const shortText = `
        What is photosynthesis?
        Define cell membrane.
        List the functions of mitochondria.
      `;

      const result = await aiManager.detectQuestions(shortText);

      expect(result).toBeDefined();
      expect(result.short_question_count).toBeGreaterThan(0);
    });

    it('should detect long questions', async () => {
      const longText = `
        Explain in detail the process of photosynthesis including the light-dependent and light-independent reactions.
        Describe with examples the different types of chemical bonds and their properties.
      `;

      const result = await aiManager.detectQuestions(longText);

      expect(result).toBeDefined();
      expect(result.long_question_count).toBeGreaterThan(0);
    });

    it('should determine page selector visibility', async () => {
      const manyQuestionsText = `
        ${Array(15).fill(null).map((_, i) => `Question ${i + 1}?`).join('\n')}
      `;

      const result = await aiManager.detectQuestions(manyQuestionsText);

      expect(result).toBeDefined();
      expect(result.show_page_selector).toBe(true);
    });
  });

  describe('Confidence Scoring', () => {
    it('should provide confidence scores', async () => {
      const clearText = `
        Biology: The Study of Life
        Chapter 1: Cells
        Cells are the fundamental units of life.
        All living organisms are composed of cells.
      `;

      const result = await aiManager.classifyLectureContent(clearText);

      expect(result).toBeDefined();
      expect(result.subject_confidence).toBeGreaterThan(0);
      expect(result.overall_confidence).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle very short content', async () => {
      const shortText = 'Cell';

      const result = await aiManager.classifyLectureContent(shortText);

      expect(result).toBeDefined();
    });

    it('should handle very long content', async () => {
      const longText = 'Biology '.repeat(10000);

      const result = await aiManager.classifyLectureContent(longText);

      expect(result).toBeDefined();
    });

    it('should handle special characters', async () => {
      const specialText = `
        Biology: The Study of Life © 2024
        Chapter 1: Cells
        Formula: H₂O
        Temperature: 25°C
      `;

      const result = await aiManager.classifyLectureContent(specialText);

      expect(result).toBeDefined();
    });
  });
});
