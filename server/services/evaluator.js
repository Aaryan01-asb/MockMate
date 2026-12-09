const { generateJson } = require('./gemini');
const { getEvaluationSystemInstruction, buildEvaluationPrompt } = require('../prompts/evaluationPrompt');
const { parseEvaluationResponse, getFallbackEvaluation } = require('../utils/safeJson');

/**
 * Evaluate a candidate's answer using Gemini, with safe fallback on any failure.
 */
async function evaluateAnswer(params) {
  const { category, interviewer = 'aria', needNextQuestion = true, followUpAllowed = true } = params;
  const t0 = Date.now();
  try {
    const userPrompt = buildEvaluationPrompt(params);
    const rawText = await generateJson({
      systemInstruction: getEvaluationSystemInstruction(interviewer),
      userPrompt,
      temperature: 0.4,
      timeoutMs: 12000,
      model: process.env.GEMINI_FAST_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      maxOutputTokens: 240,
      thinkingBudget: 0,
    });
    console.log(`[evaluate] gemini_ms=${Date.now() - t0}`);
    return parseEvaluationResponse(rawText, { category, needNextQuestion, followUpAllowed });
  } catch (err) {
    console.error(`[evaluate] fallback after gemini_ms=${Date.now() - t0}:`, err.message);
    return getFallbackEvaluation(category, needNextQuestion);
  }
}

module.exports = {
  evaluateAnswer,
};
