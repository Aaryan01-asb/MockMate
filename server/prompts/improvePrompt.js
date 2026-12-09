/**
 * Prompt builder for "Improve my resume with AI".
 */
function buildImprovePrompt({ resumeText, targetRole, missingKeywords = [], improvements = [] }) {
  const roleLabel = targetRole && targetRole.trim()
    ? targetRole.trim()
    : 'General Software / Technical Role';

  const systemInstruction = [
    'You are an expert technical resume writer and career coach.',
    'Rewrite weak resume bullets into high-impact, ATS-optimized, measurable bullet points.',
    'Never invent fake companies or degrees; only strengthen and quantify the phrasing of existing experience.',
    'Return ONLY valid JSON matching the requested schema. No markdown fences.',
  ].join(' ');

  const userPrompt = `Improve this resume for the target role: "${roleLabel}".

MISSING KEYWORDS TO NATURALLY INCORPORATE (where truthful): ${missingKeywords.join(', ') || 'None specified'}
KEY IMPROVEMENT AREAS: ${improvements.join(' | ') || 'General clarity and impact'}

RESUME TEXT:
"""
${String(resumeText || '').slice(0, 8000)}
"""

Return a single JSON object with this exact structure:
{
  "headlineSummary": "<2-3 sentence rewritten professional summary tailored to the target role>",
  "rewrittenBullets": [
    {
      "original": "<existing bullet or phrase from the resume>",
      "improved": "<stronger action-verb + metric/impact rewrite>",
      "impactNote": "<short 1-sentence explanation of why this version scores better>"
    }
  ],
  "keywordsAdded": ["<list of 5 to 8 relevant keywords woven into the suggestions>"],
  "formattingTips": ["<3 to 4 concise ATS formatting tips>"]
}

Provide 4 to 6 items in "rewrittenBullets".`;

  return { systemInstruction, userPrompt };
}

module.exports = {
  buildImprovePrompt,
};
