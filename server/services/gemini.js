const { GoogleGenAI } = require('@google/genai');

const TIMEOUT_MS = 60000;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenAI({ apiKey });
}

function getModelName() {
  return process.env.GEMINI_MODEL || 'gemini-2.5-flash';
}

async function withTimeout(promise, ms) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Gemini request timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

async function callWithRetry(fn, timeoutMs = TIMEOUT_MS) {
  try {
    return await withTimeout(fn(), timeoutMs);
  } catch (firstErr) {
    // Retry once on failure
    return await withTimeout(fn(), timeoutMs);
  }
}

/**
 * Call Gemini with JSON output mode (temperature 0.4 by default).
 */
async function generateJson({
  systemInstruction,
  userPrompt,
  temperature = 0.4,
  timeoutMs = TIMEOUT_MS,
  model: modelOverride,
  maxOutputTokens,
  thinkingBudget,
}) {
  const ai = getClient();
  const model = modelOverride || getModelName();

  const config = {
    systemInstruction,
    temperature,
    responseMimeType: 'application/json',
  };
  if (typeof maxOutputTokens === 'number') {
    config.maxOutputTokens = maxOutputTokens;
  }
  if (typeof thinkingBudget === 'number') {
    config.thinkingConfig = { thinkingBudget };
  }

  return callWithRetry(async () => {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config,
    });
    return response.text;
  }, timeoutMs);
}

/**
 * Call Gemini for plain text output (temperature 0.8 by default).
 */
async function generateText({ systemInstruction, userPrompt, temperature = 0.8 }) {
  const ai = getClient();
  const model = getModelName();

  return callWithRetry(async () => {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature,
      },
    });
    return response.text;
  });
}

function pcm16ToWavBase64(pcmBase64, sampleRate = 24000) {
  const pcmBuffer = Buffer.from(pcmBase64, 'base64');
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]).toString('base64');
}

/**
 * Generate spoken audio using Gemini TTS prebuilt voices.
 * "aria" -> Kore (female), "rohan" -> Puck (male), "aryan" -> Fenrir (male).
 * Strict 3.5s timeout with zero retries so startup/turns never hang.
 */
async function generateSpeech({ text, interviewer = 'aria', timeoutMs = 3500 }) {
  const ai = getClient();
  const ttsModel = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const voiceName =
    interviewer === 'aryan'
      ? 'Fenrir'
      : interviewer === 'rohan'
      ? 'Puck'
      : 'Kore';

  const response = await withTimeout(
    ai.models.generateContent({
      model: ttsModel,
      contents: [{ parts: [{ text: String(text || '').trim() }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }),
    timeoutMs
  );

  const parts = response?.candidates?.[0]?.content?.parts || [];
  const audioPart = parts.find((p) => p.inlineData?.data);
  if (!audioPart) {
    throw new Error('Gemini TTS returned no audio data');
  }

  const rawMime = audioPart.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000';
  const rawBase64 = audioPart.inlineData.data;

  if (rawMime.toLowerCase().includes('pcm') || rawMime.toLowerCase().includes('l16')) {
    const rateMatch = rawMime.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    return {
      audioBase64: pcm16ToWavBase64(rawBase64, sampleRate),
      mimeType: 'audio/wav',
    };
  }

  return {
    audioBase64: rawBase64,
    mimeType: rawMime,
  };
}

/**
 * Extract plain text from a raw PDF buffer using Gemini inlineData as a fallback
 * when pdf-parse fails (e.g. bad XRef entry) or encounters a scanned PDF.
 */
async function extractPdfTextWithGemini(buffer, { timeoutMs = 45000 } = {}) {
  const ai = getClient();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: buffer.toString('base64'),
              },
            },
            {
              text: 'Extract all plain text from this resume PDF cleanly in reading order. Return only the extracted plain text with no markdown fences or commentary.',
            },
          ],
        },
      ],
    }),
    timeoutMs
  );

  return (response?.text || '').replace(/\s+/g, ' ').trim();
}

module.exports = {
  generateJson,
  generateText,
  generateSpeech,
  extractPdfTextWithGemini,
};
