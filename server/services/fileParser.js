/**
 * File Parser Service
 * 
 * Extracts text from PDF and DOCX files using pdf-parse and mammoth.
 */

import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export const parsePDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF parsing error, attempting plain-text fallback:', error.message);
    
    // Check if it's actually a plain text file renamed to .pdf
    const textContent = buffer.toString('utf-8');
    if (textContent && textContent.trim().length > 20) {
      console.log('Plain-text fallback succeeded.');
      return textContent;
    }
    
    throw new Error('Failed to parse PDF file. The file may be corrupted or password-protected.');
  }
};

/**
 * Parse a DOCX file buffer and extract text content
 * @param {Buffer} buffer - DOCX file buffer
 * @returns {Promise<string>} Extracted text
 */
export const parseDOCX = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error) {
    console.error('DOCX parsing error:', error.message);
    throw new Error('Failed to parse DOCX file. The file may be corrupted.');
  }
};

/**
 * Auto-detect file type and parse accordingly
 * @param {Buffer} buffer - File buffer
 * @param {string} mimetype - MIME type of the file
 * @param {string} originalname - Original filename
 * @returns {Promise<string>} Extracted text
 */
export const parseFile = async (buffer, mimetype, originalname) => {
  const extension = originalname?.toLowerCase().split('.').pop();

  if (mimetype === 'application/pdf' || extension === 'pdf') {
    return parsePDF(buffer);
  }

  if (
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    extension === 'docx'
  ) {
    return parseDOCX(buffer);
  }

  throw new Error(`Unsupported file type: ${mimetype || extension}. Only PDF and DOCX files are accepted.`);
};
