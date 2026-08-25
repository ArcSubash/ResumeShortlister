/**
 * OpenRouter AI Service
 * 
 * Uses OpenRouter API (fully compatible with the OpenAI SDK) for fast,
 * highly accurate resume analysis, job matching, and structured data generation.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// We'll use the gemini-3.6-flash model for speed and cost efficiency
const MODEL_NAME = 'gemini-3.6-flash';

/**
 * Helper: send a prompt to Gemini and parse the JSON response
 */
const askOpenRouter = async (prompt) => {
  const maxRetries = 3;
  let delay = 1500;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: MODEL_NAME,
        systemInstruction: "You are an expert resume analyst, HR professional, and recruiter. You always return responses in strict valid JSON format as requested. Do not include markdown codeblocks."
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text().trim();
      
      // Strip markdown code fences if present (e.g. ```json ... ```)
      text = text.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();

      return JSON.parse(text);
    } catch (error) {
      console.warn(`Gemini API attempt ${attempt} failed: ${error.message}`);
      
      if (attempt === maxRetries) {
        console.error('Gemini API error (final attempt):', error.message);
        if (error instanceof SyntaxError) {
          throw new Error('AI returned an invalid response format. Please try again.');
        }
        throw new Error(`AI analysis failed after ${maxRetries} retries: ${error.message}`);
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
};

/**
 * Analyze a resume: extract structured data and generate scores
 * @param {string} text - Extracted resume text
 * @returns {Promise<Object>} Structured resume analysis
 */
export const analyzeResume = async (text) => {
  const prompt = `
Analyze the following resume text and extract structured information.

RESUME TEXT:
"""
${text.substring(0, 15000)}
"""

Return a JSON object with EXACTLY this structure:
{
  "candidateName": "Full name of the candidate",
  "email": "Email address or empty string",
  "phone": "Phone number or empty string",
  "skills": {
    "programming": ["list of programming languages"],
    "frameworks": ["list of frameworks and libraries"],
    "databases": ["list of databases"],
    "tools": ["list of tools, platforms, and technologies"],
    "softSkills": ["list of soft skills"]
  },
  "education": [
    {
      "degree": "Degree name",
      "institution": "University/College name",
      "year": "Year or date range",
      "gpa": "GPA if mentioned, else empty string"
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Brief description",
      "technologies": ["technologies used"]
    }
  ],
  "experience": [
    {
      "title": "Job title",
      "company": "Company name",
      "duration": "Duration or date range",
      "description": "Brief description of responsibilities"
    }
  ],
  "certifications": ["list of certifications"],
  "achievements": ["list of achievements and awards"],
  "aiScore": 75,
  "atsScore": 70,
  "grammarScore": 80,
  "formattingScore": 65,
  "readabilityScore": 75,
  "aiSummary": "A professional 3-4 sentence summary of the candidate",
  "strengths": ["list of 3-5 key strengths"],
  "weaknesses": ["list of 2-4 areas for improvement"],
  "missingSections": ["list of missing resume sections like 'Summary', 'Projects', etc."],
  "suggestions": ["list of 3-5 actionable improvement suggestions"],
  "recommendations": "Overall recommendation text"
}

Scoring Guidelines:
- aiScore: Overall resume quality (0-100).
- atsScore: ATS compatibility (0-100).
- grammarScore: Grammar and language quality (0-100).
- formattingScore: Resume structure and organization (0-100).
- readabilityScore: How easy it is to read and scan (0-100).

Be thorough but realistic. If information is not available, use empty strings or empty arrays.
`;

  return askOpenRouter(prompt);
};

/**
 * Match a resume against a job description
 * @param {string} resumeText - Extracted resume text
 * @param {string} jobDescription - Job description text
 * @param {string[]} requiredSkills - Required skills from the job
 * @returns {Promise<Object>} Match analysis
 */
export const matchResumeToJob = async (resumeText, jobDescription, requiredSkills = []) => {
  const prompt = `
Compare the following resume against the job description and provide a detailed match analysis.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.substring(0, 5000)}
"""

REQUIRED SKILLS: ${requiredSkills.join(', ') || 'Not specified'}

Return a JSON object with EXACTLY this structure:
{
  "matchScores": {
    "overall": 78,
    "skill": 82,
    "experience": 70,
    "education": 75,
    "keyword": 80
  },
  "matchedSkills": ["list of skills that match the job requirements"],
  "missingSkills": ["list of required skills missing from the resume"],
  "matchRecommendation": "Strong Match",
  "analysis": "Detailed 2-3 sentence analysis of the match"
}

Match Recommendation must be exactly one of:
- "Excellent Match" (overall >= 85)
- "Strong Match" (overall >= 70)
- "Average Match" (overall >= 50)
- "Weak Match" (overall < 50)

All scores must be integers between 0 and 100.
`;

  return askOpenRouter(prompt);
};

/**
 * Match multiple resumes against a job description in a single prompt
 * @param {Array<Object>} resumes - List of resumes (each with _id, candidateName, extractedText)
 * @param {string} jobDescription - Job description text
 * @param {string[]} requiredSkills - Required skills list
 * @returns {Promise<Object>} Object containing results array
 */
export const matchMultipleResumesToJob = async (resumes, jobDescription, requiredSkills = []) => {
  const resumesData = resumes.map(r => ({
    id: r._id.toString(),
    name: r.candidateName,
    text: r.extractedText?.substring(0, 3000) || ''
  }));

  const prompt = `
Compare the following candidate resumes against the job description and evaluate how well each candidate matches.

JOB DESCRIPTION:
"""
${jobDescription.substring(0, 4000)}
"""

REQUIRED SKILLS: ${requiredSkills.join(', ') || 'Not specified'}

CANDIDATES RESUMES TO MATCH:
${resumesData.map((r, i) => `
--- CANDIDATE #${i+1} ---
ID: ${r.id}
Name: ${r.name}
Resume Text:
${r.text}
`).join('\n')}

For each candidate, calculate match scores (overall, skill, experience, education, keyword) out of 100, identify matched skills, missing skills, select a match recommendation (Excellent Match / Strong Match / Average Match / Weak Match), and write a short analysis.

Return a JSON object containing a "results" array with this exact structure:
{
  "results": [
    {
      "resumeId": "The candidate ID provided",
      "matchScores": {
        "overall": 85,
        "skill": 90,
        "experience": 80,
        "education": 75,
        "keyword": 85
      },
      "matchedSkills": ["list of skills that match the job requirements"],
      "missingSkills": ["list of required skills missing from the resume"],
      "matchRecommendation": "Excellent Match",
      "analysis": "Short analysis paragraph"
    }
  ]
}

Match Recommendation guidelines:
- "Excellent Match" (overall >= 85)
- "Strong Match" (overall >= 70)
- "Average Match" (overall >= 50)
- "Weak Match" (overall < 50)
`;

  return askOpenRouter(prompt);
};

/**
 * Generate interview questions based on resume and job description
 * @param {string} resumeText - Resume text
 * @param {string} jobDescription - Job description text
 * @returns {Promise<Object>} Interview questions
 */
export const generateInterviewQuestions = async (resumeText, jobDescription) => {
  const prompt = `
Based on the candidate's resume and the job description, generate relevant interview questions.

RESUME:
"""
${resumeText.substring(0, 8000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.substring(0, 4000)}
"""

Return a JSON object with this structure:
{
  "technical": [
    {"question": "Technical question text", "difficulty": "Easy|Medium|Hard", "topic": "Relevant skill/topic"}
  ],
  "behavioral": [
    {"question": "Behavioral question text", "purpose": "What it assesses"}
  ],
  "situational": [
    {"question": "Situational question text", "purpose": "What it evaluates"}
  ],
  "roleSpecific": [
    {"question": "Role-specific question text", "topic": "Related topic"}
  ]
}

Generate 5 technical, 3 behavioral, 3 situational, and 3 role-specific questions.
`;

  return askOpenRouter(prompt);
};

/**
 * Generate a cover letter for a candidate
 * @param {Object} resumeData - Parsed resume data
 * @param {Object} jobData - Job data
 * @returns {Promise<Object>} Cover letter
 */
export const generateCoverLetter = async (resumeData, jobData) => {
  const prompt = `
Write a compelling cover letter for this candidate applying to this job.

CANDIDATE: ${resumeData.candidateName || 'Candidate'}
SKILLS: ${JSON.stringify(resumeData.skills || {})}
EXPERIENCE: ${JSON.stringify(resumeData.experience || [])}
EDUCATION: ${JSON.stringify(resumeData.education || [])}

JOB TITLE: ${jobData.title || 'Position'}
COMPANY: ${jobData.company || 'Company'}
JOB DESCRIPTION: ${jobData.description?.substring(0, 3000) || ''}

Return a JSON object:
{
  "coverLetter": "Full professional cover letter text with paragraphs separated by \\n\\n",
  "keyHighlights": ["3-5 key points emphasized in the letter"],
  "tone": "Professional/Enthusiastic/Formal"
}
`;

  return askOpenRouter(prompt);
};

/**
 * Suggest the best job role for a candidate
 * @param {string} resumeText - Resume text
 * @returns {Promise<Object>} Best job role suggestions
 */
export const suggestBestJobRole = async (resumeText) => {
  const prompt = `
Based on this resume, suggest the most suitable job roles for this candidate.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

Return a JSON object:
{
  "topRole": "Best matching job role/title",
  "alternativeRoles": ["4-5 other suitable roles"],
  "industryFit": ["2-3 industries that match the profile"],
  "seniorityLevel": "Junior/Mid/Senior/Lead/Principal",
  "reasoning": "2-3 sentence explanation of why these roles fit"
}
`;

  return askOpenRouter(prompt);
};

/**
 * Analyze keyword density in a resume
 * @param {string} resumeText - Resume text
 * @returns {Promise<Object>} Keyword density analysis
 */
export const analyzeKeywordDensity = async (resumeText) => {
  const prompt = `
Analyze the keyword density and important terms in this resume.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

Return a JSON object:
{
  "topKeywords": [
    {"keyword": "term", "count": 5, "category": "Technical/Soft/Industry"}
  ],
  "technicalTerms": ["list of technical terms found"],
  "actionVerbs": ["list of action verbs used"],
  "buzzwords": ["list of industry buzzwords"],
  "missingKeywords": ["important keywords that are missing for ATS optimization"],
  "density": {
    "technical": 45,
    "soft": 20,
    "action": 15,
    "industry": 20
  }
}

List top 20 keywords sorted by frequency.
`;

  return askOpenRouter(prompt);
};

/**
 * Analyze skill gaps between resume and job description
 * @param {string} resumeText - Resume text
 * @param {string} jobDescription - Job description
 * @returns {Promise<Object>} Skill gap analysis
 */
export const analyzeSkillGaps = async (resumeText, jobDescription) => {
  const prompt = `
Perform a detailed skill gap analysis between this resume and job description.

RESUME:
"""
${resumeText.substring(0, 8000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.substring(0, 4000)}
"""

Return a JSON object:
{
  "matchedSkills": [
    {"skill": "skill name", "proficiency": "Beginner|Intermediate|Advanced|Expert", "importance": "Critical|Important|Nice-to-have"}
  ],
  "missingSkills": [
    {"skill": "skill name", "importance": "Critical|Important|Nice-to-have", "learningTime": "estimated time to learn"}
  ],
  "partialMatches": [
    {"required": "required skill", "has": "similar skill the candidate has", "gap": "description of the gap"}
  ],
  "overallGapScore": 25,
  "recommendations": ["3-5 specific recommendations to close skill gaps"]
}
`;

  return askOpenRouter(prompt);
};

/**
 * Generate career growth suggestions
 * @param {string} resumeText - Resume text
 * @returns {Promise<Object>} Career growth suggestions
 */
export const generateCareerSuggestions = async (resumeText) => {
  const prompt = `
Based on this candidate's resume, provide career growth suggestions and a development roadmap.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

Return a JSON object:
{
  "currentLevel": "Junior/Mid/Senior/Lead/Principal",
  "nextRole": "Suggested next career move",
  "shortTermGoals": ["3-4 goals for the next 6 months"],
  "longTermGoals": ["3-4 goals for the next 2-3 years"],
  "skillsToLearn": ["5-6 skills to learn next, ordered by priority"],
  "certificationsRecommended": ["2-3 relevant certifications to pursue"],
  "careerPaths": [
    {"path": "Career path name", "description": "Brief description", "timeline": "Estimated timeline"}
  ],
  "tips": ["5-6 actionable career tips"]
}
`;

  return askOpenRouter(prompt);
};

/**
 * Generate resume improvement tips
 * @param {string} resumeText - Resume text
 * @returns {Promise<Object>} Improvement tips
 */
export const generateResumeTips = async (resumeText) => {
  const prompt = `
As an expert resume coach, provide detailed improvement tips for this resume.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

Return a JSON object:
{
  "overallGrade": "A/B/C/D/F",
  "contentTips": ["3-5 tips to improve content"],
  "formatTips": ["3-5 tips to improve formatting"],
  "atsTips": ["3-5 tips to improve ATS compatibility"],
  "indigoTips": ["3-5 tips to make achievements more impactful"],
  "languageTips": ["3-5 tips to improve language and tone"],
  "sectionRecommendations": {
    "add": ["sections to add"],
    "improve": ["sections to improve"],
    "remove": ["sections to remove or reduce"]
  },
  "beforeAfterExamples": [
    {"before": "weak bullet point", "after": "improved version", "reason": "why it's better"}
  ]
}
`;

  return askOpenRouter(prompt);
};

/**
 * Generate candidate strength radar data
 * @param {string} resumeText - Resume text
 * @returns {Promise<Object>} Radar chart data
 */
export const generateStrengthRadar = async (resumeText) => {
  const prompt = `
Evaluate this candidate's strengths across multiple dimensions for a radar chart visualization.

RESUME:
"""
${resumeText.substring(0, 10000)}
"""

Return a JSON object:
{
  "dimensions": [
    {"name": "Technical Skills", "score": 85},
    {"name": "Experience", "score": 70},
    {"name": "Education", "score": 75},
    {"name": "Projects", "score": 80},
    {"name": "Communication", "score": 65},
    {"name": "Leadership", "score": 50},
    {"name": "Problem Solving", "score": 75},
    {"name": "Domain Knowledge", "score": 60}
  ],
  "topStrength": "Technical Skills",
  "areaToImprove": "Leadership",
  "summary": "Brief summary of overall candidate profile"
}
`;

  return askOpenRouter(prompt);
};
