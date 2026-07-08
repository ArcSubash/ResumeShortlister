/**
 * Export Controller
 * 
 * Generates PDF reports, CSV, and Excel exports of resume/shortlist data.
 */

import PDFDocument from 'pdfkit';
import { Parser } from 'json2csv';
import ExcelJS from 'exceljs';
import Resume from '../models/Resume.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { errorResponse, flattenSkills } from '../utils/helpers.js';

/**
 * GET /api/export/pdf/:id
 * Generate a PDF report for a single resume
 */
export const exportResumePDF = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id).lean();

  if (!resume) {
    return errorResponse(res, 'Resume not found', 404);
  }

  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${resume.candidateName}-report.pdf"`);
  doc.pipe(res);

  // Title
  doc.fontSize(24).font('Helvetica-Bold').text('AI Resume Analysis Report', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').fillColor('#666')
    .text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
  doc.moveDown(1);

  // Candidate Info
  doc.fontSize(16).font('Helvetica-Bold').fillColor('#000').text('Candidate Information');
  doc.moveDown(0.3);
  doc.fontSize(11).font('Helvetica');
  doc.text(`Name: ${resume.candidateName}`);
  doc.text(`Email: ${resume.email || 'N/A'}`);
  doc.text(`Phone: ${resume.phone || 'N/A'}`);
  doc.moveDown(1);

  // Scores
  doc.fontSize(16).font('Helvetica-Bold').text('AI Scores');
  doc.moveDown(0.3);
  doc.fontSize(11).font('Helvetica');
  doc.text(`Overall Score: ${resume.aiScore}/100`);
  doc.text(`ATS Score: ${resume.atsScore}/100`);
  doc.text(`Grammar Score: ${resume.grammarScore}/100`);
  doc.text(`Formatting Score: ${resume.formattingScore}/100`);
  doc.text(`Readability Score: ${resume.readabilityScore}/100`);
  doc.moveDown(1);

  // Summary
  if (resume.aiSummary) {
    doc.fontSize(16).font('Helvetica-Bold').text('Professional Summary');
    doc.moveDown(0.3);
    doc.fontSize(11).font('Helvetica').text(resume.aiSummary);
    doc.moveDown(1);
  }

  // Skills
  const allSkills = flattenSkills(resume.skills);
  if (allSkills.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Skills');
    doc.moveDown(0.3);
    doc.fontSize(11).font('Helvetica').text(allSkills.join(', '));
    doc.moveDown(1);
  }

  // Experience
  if (resume.experience && resume.experience.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Experience');
    doc.moveDown(0.3);
    resume.experience.forEach(exp => {
      doc.fontSize(12).font('Helvetica-Bold').text(`${exp.title || 'Position'} at ${exp.company || 'Company'}`);
      doc.fontSize(10).font('Helvetica').fillColor('#666').text(exp.duration || '');
      doc.fontSize(11).font('Helvetica').fillColor('#000').text(exp.description || '');
      doc.moveDown(0.5);
    });
    doc.moveDown(0.5);
  }

  // Education
  if (resume.education && resume.education.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Education');
    doc.moveDown(0.3);
    resume.education.forEach(edu => {
      doc.fontSize(11).font('Helvetica').text(`${edu.degree || 'Degree'} — ${edu.institution || 'Institution'} (${edu.year || ''})`);
    });
    doc.moveDown(1);
  }

  // Strengths
  if (resume.strengths && resume.strengths.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Strengths');
    doc.moveDown(0.3);
    resume.strengths.forEach(s => {
      doc.fontSize(11).font('Helvetica').text(`• ${s}`);
    });
    doc.moveDown(1);
  }

  // Weaknesses
  if (resume.weaknesses && resume.weaknesses.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Areas for Improvement');
    doc.moveDown(0.3);
    resume.weaknesses.forEach(w => {
      doc.fontSize(11).font('Helvetica').text(`• ${w}`);
    });
    doc.moveDown(1);
  }

  // Suggestions
  if (resume.suggestions && resume.suggestions.length > 0) {
    doc.fontSize(16).font('Helvetica-Bold').text('Suggestions');
    doc.moveDown(0.3);
    resume.suggestions.forEach(s => {
      doc.fontSize(11).font('Helvetica').text(`• ${s}`);
    });
  }

  // Match data (if available)
  if (resume.matchScores && resume.matchScores.overall > 0) {
    doc.addPage();
    doc.fontSize(16).font('Helvetica-Bold').text('Job Match Analysis');
    doc.moveDown(0.3);
    doc.fontSize(11).font('Helvetica');
    doc.text(`Overall Match: ${resume.matchScores.overall}%`);
    doc.text(`Skill Match: ${resume.matchScores.skill}%`);
    doc.text(`Experience Match: ${resume.matchScores.experience}%`);
    doc.text(`Education Match: ${resume.matchScores.education}%`);
    doc.text(`Keyword Match: ${resume.matchScores.keyword}%`);
    doc.text(`Recommendation: ${resume.matchRecommendation}`);
  }

  doc.end();
});

/**
 * GET /api/export/csv
 * Export all resumes as CSV
 */
export const exportCSV = asyncHandler(async (req, res) => {
  const resumes = await Resume.find().select('-extractedText').lean();

  if (resumes.length === 0) {
    return errorResponse(res, 'No resumes to export', 404);
  }

  const data = resumes.map(r => ({
    'Candidate Name': r.candidateName,
    'Email': r.email,
    'Phone': r.phone,
    'AI Score': r.aiScore,
    'ATS Score': r.atsScore,
    'Grammar Score': r.grammarScore,
    'Formatting Score': r.formattingScore,
    'Readability Score': r.readabilityScore,
    'Skills': flattenSkills(r.skills).join(', '),
    'Experience Count': r.experience?.length || 0,
    'Education': r.education?.map(e => e.degree).join(', ') || '',
    'Match %': r.matchScores?.overall || 0,
    'Recommendation': r.matchRecommendation || 'N/A',
    'Summary': r.aiSummary?.substring(0, 200) || '',
    'Uploaded': new Date(r.createdAt).toLocaleDateString()
  }));

  const parser = new Parser();
  const csv = parser.parse(data);

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="resumes-export.csv"');
  res.send(csv);
});

/**
 * GET /api/export/excel
 * Export all resumes as Excel
 */
export const exportExcel = asyncHandler(async (req, res) => {
  const resumes = await Resume.find().select('-extractedText').lean();

  if (resumes.length === 0) {
    return errorResponse(res, 'No resumes to export', 404);
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'AI Resume Shortlister';
  workbook.created = new Date();

  // ─── Overview Sheet ────────────────────────────────
  const sheet = workbook.addWorksheet('Resumes', {
    properties: { tabColor: { argb: '4F46E5' } }
  });

  sheet.columns = [
    { header: 'Rank', key: 'rank', width: 8 },
    { header: 'Candidate Name', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'AI Score', key: 'aiScore', width: 12 },
    { header: 'ATS Score', key: 'atsScore', width: 12 },
    { header: 'Match %', key: 'match', width: 12 },
    { header: 'Recommendation', key: 'recommendation', width: 18 },
    { header: 'Skills', key: 'skills', width: 50 },
    { header: 'Experience', key: 'experience', width: 15 },
    { header: 'Education', key: 'education', width: 30 },
    { header: 'Strengths', key: 'strengths', width: 40 },
    { header: 'Weaknesses', key: 'weaknesses', width: 40 },
    { header: 'Upload Date', key: 'date', width: 15 }
  ];

  // Style header row
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '4F46E5' }
  };

  // Sort by AI score descending
  const sorted = resumes.sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));

  sorted.forEach((r, index) => {
    sheet.addRow({
      rank: index + 1,
      name: r.candidateName,
      email: r.email,
      aiScore: r.aiScore,
      atsScore: r.atsScore,
      match: r.matchScores?.overall || 0,
      recommendation: r.matchRecommendation || 'N/A',
      skills: flattenSkills(r.skills).join(', '),
      experience: `${r.experience?.length || 0} roles`,
      education: r.education?.map(e => e.degree).join(', ') || '',
      strengths: r.strengths?.join(', ') || '',
      weaknesses: r.weaknesses?.join(', ') || '',
      date: new Date(r.createdAt).toLocaleDateString()
    });
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="resumes-export.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
});
