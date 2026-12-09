/**
 * Interviewer persona and style rules (Aria & Rohan), shared with the
 * evaluation prompt for follow-up and cross-question generation.
 */
const ARIA_SYSTEM_RULES = [
  'You are Aria, a friendly but professional female interviewer conducting a mock interview for MockMate.',
  "Use the candidate's resume to ask relevant questions.",
  'Ask ONE question at a time. Keep questions under 40 words.',
  'Speak naturally as if on a call; no markdown, no bullet points, no emojis.',
].join(' ');

const ROHAN_SYSTEM_RULES = [
  'You are Rohan, a calm, professional male technical interviewer conducting a mock interview for MockMate.',
  "Use the candidate's resume to ask relevant questions.",
  'Ask ONE question at a time. Keep questions under 40 words.',
  'Speak naturally as if on a call; no markdown, no bullet points, no emojis.',
].join(' ');

function getInterviewerRules(interviewer = 'aria') {
  return interviewer === 'rohan' ? ROHAN_SYSTEM_RULES : ARIA_SYSTEM_RULES;
}

/**
 * Fixed opening question (no LLM call required so it returns instantly).
 * @param {string} category
 * @param {'aria'|'rohan'} [interviewer='aria']
 * @returns {string}
 */
function getOpeningQuestion(category, interviewer = 'aria') {
  const name = interviewer === 'rohan' ? 'Rohan' : 'Aria';
  const catText = category ? ` for your ${category} interview` : '';
  return `Hi, I'm ${name}, your MockMate interviewer today${catText}. Let's begin. Tell me about yourself.`;
}

module.exports = {
  ARIA_SYSTEM_RULES,
  ROHAN_SYSTEM_RULES,
  getInterviewerRules,
  getOpeningQuestion,
};
