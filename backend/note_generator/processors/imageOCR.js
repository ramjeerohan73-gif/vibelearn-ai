import fs from 'fs';
import Tesseract from 'tesseract.js';
import sharp from 'sharp';

/**
 * Extract text from images using OCR
 */
export async function extractTextFromImage(filePath) {
  try {
    // Preprocess image for better OCR results
    const processedImagePath = await preprocessImage(filePath);
    
    // Perform OCR using Tesseract.js
    const result = await Tesseract.recognize(
      processedImagePath,
      'eng',
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        }
      }
    );

    // Clean up processed image
    if (processedImagePath !== filePath) {
      fs.unlinkSync(processedImagePath);
    }

    return {
      text: result.data.text,
      confidence: result.data.confidence,
      wordCount: result.data.words.length,
      lines: result.data.lines
    };
  } catch (error) {
    console.error('Image OCR error:', error);
    throw new Error('Failed to extract text from image');
  }
}

/**
 * Preprocess image for better OCR accuracy
 */
async function preprocessImage(inputPath) {
  try {
    const outputPath = inputPath.replace(/\.[^/.]+$/, '_processed.png');
    
    await sharp(inputPath)
      .grayscale()
      .normalize()
      .sharpen()
      .toFile(outputPath);

    return outputPath;
  } catch (error) {
    console.error('Image preprocessing error:', error);
    // If preprocessing fails, return original path
    return inputPath;
  }
}

/**
 * Extract text from HEIC images (convert to PNG first)
 */
export async function extractTextFromHEIC(filePath) {
  try {
    // Convert HEIC to PNG using sharp
    const pngPath = filePath.replace(/\.heic$/i, '_converted.png');
    
    await sharp(filePath)
      .toFile(pngPath);

    // Extract text from converted PNG
    const result = await extractTextFromImage(pngPath);

    // Clean up converted file
    fs.unlinkSync(pngPath);

    return result;
  } catch (error) {
    console.error('HEIC OCR error:', error);
    throw new Error('Failed to extract text from HEIC image');
  }
}
