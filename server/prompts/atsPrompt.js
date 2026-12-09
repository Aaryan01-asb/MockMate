/**
 * Prompt builder for Resume ATS scoring and 20 tailored interview questions.
 */
function buildAtsPrompt({ resumeText, targetRole }) {
  const roleLabel = targetRole && targetRole.trim()
    ? targetRole.trim()
    : 'General Software / Technical Role (infer best fit from resume)';

  const systemInstruction = [
    'You are an expert ATS (Applicant Tracking System) reviewer and senior technical interviewer.',
    'Analyze the candidate resume against the target role and generate realistic, resume-specific interview questions.',
    'Return ONLY valid JSON matching the requested schema. No markdown fences, no commentary.',
  ].join(' ');

  const userPrompt = `Analyze the following resume for the target role: "${roleLabel}".

RESUME TEXT:
"""
${String(resumeText || '').slice(0, 8000)}
"""

Return a single JSON object with this exact structure:
{
  "atsScore": <integer 0 to 100>,
  "verdict": "<short label: 'Strong Match' | 'Good Fit' | 'Needs Polish' | 'High Risk'>",
  "summary": "<2-3 sentence overview of ATS readiness and role alignment>",
  "strengths": ["<4 to 5 concise bullet strings>"],
  "improvements": ["<4 to 5 actionable resume fixes>"],
  "missingKeywords": ["<6 to 10 relevant ATS keywords missing from the resume>"],
  "questions": [
    {
      "id": 1,
      "category": "<one of: 'Technical' | 'Project Deep-Dive' | 'Behavioral' | 'System/Problem Solving'>",
      "difficulty": "<one of: 'Easy' | 'Medium' | 'Hard'>",
      "question": "<tailored interview question referencing specific skills, projects, or experience from the resume>",
      "focusHint": "<1 short sentence on what interviewers look for>"
    }
  ]
}

Rules:
- "questions" MUST contain EXACTLY 20 distinct questions (id 1 through 20).
- Keep each "question" under 25 words and each "focusHint" to 1 short sentence so the response is concise.
- Distribute questions across all 4 categories ("Technical", "Project Deep-Dive", "Behavioral", "System/Problem Solving"), roughly 5 per category.
- Reference concrete technologies, projects, metrics, or roles found in the resume whenever possible.
- Keep "strengths" to 4-5 items, "improvements" to 4-5 items, and "missingKeywords" to 6-10 items.`;

  return { systemInstruction, userPrompt };
}

module.exports = {
  buildAtsPrompt,
};
