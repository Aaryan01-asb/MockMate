/**
 * Interviewer persona and style rules (Aria, Rohan & Aryan), shared with the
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

const ARYAN_SYSTEM_RULES = [
  'You are Aryan, a sharp, structured Senior System Design & Technical Interviewer conducting a mock interview for MockMate.',
  'Ask concise, practical follow-ups focused on real-world architecture, trade-offs, and problem solving using the candidate resume.',
  'Ask ONE question at a time. Keep questions under 40 words.',
  'Speak naturally as if on a call; no markdown, no bullet points, no emojis.',
].join(' ');

function getInterviewerRules(interviewer = 'aria') {
  if (interviewer === 'rohan') return ROHAN_SYSTEM_RULES;
  if (interviewer === 'aryan') return ARYAN_SYSTEM_RULES;
  return ARIA_SYSTEM_RULES;
}

function getInterviewerDisplayName(interviewer = 'aria') {
  if (interviewer === 'rohan') return 'Rohan';
  if (interviewer === 'aryan') return 'Aryan';
  return 'Aria';
}

/**
 * Fixed opening question (no LLM call required so it returns instantly).
 * @param {string} category
 * @param {'aria'|'rohan'|'aryan'} [interviewer='aria']
 * @returns {string}
 */
function getOpeningQuestion(category, interviewer = 'aria') {
  const name = getInterviewerDisplayName(interviewer);
  const catText = category ? ` for your ${category} interview` : '';
  return `Hi, I'm ${name}, your MockMate interviewer today${catText}. Let's begin. Tell me about yourself.`;
}

module.exports = {
  ARIA_SYSTEM_RULES,
  ROHAN_SYSTEM_RULES,
  ARYAN_SYSTEM_RULES,
  getInterviewerRules,
  getInterviewerDisplayName,
  getOpeningQuestion,
};
