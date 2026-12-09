import { useCallback, useEffect, useRef, useState } from 'react';
import { synthesizeSpeech } from '../services/api';

const ROHAN_VOICE_HINTS = [
  'rishi',
  'david',
  'ravi',
  'guy',
  'george',
  'prabhat',
  'mark',
  'daniel',
  'google uk english male',
  'male',
];

const ARYAN_VOICE_HINTS = [
  'daniel',
  'google uk english male',
  'mark',
  'ryan',
  'alex',
  'david',
  'rishi',
  'george',
  'male',
];

const FEMALE_VOICE_HINTS = [
  'heera',
  'zira',
  'samantha',
  'google uk english female',
  'neerja',
  'aria',
  'jenny',
  'victoria',
  'karen',
  'female',
  'google us english',
];

function pickVoice(voices, interviewer = 'aria') {
  if (!voices || voices.length === 0) return null;
  const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length > 0 ? enVoices : voices;

  const hints =
    interviewer === 'aryan'
      ? ARYAN_VOICE_HINTS
      : interviewer === 'rohan'
      ? ROHAN_VOICE_HINTS
      : FEMALE_VOICE_HINTS;
  for (const hint of hints) {
    const match = pool.find((v) => v.name && v.name.toLowerCase().includes(hint));
    if (match) return match;
  }

  const priorities = ['en-IN', 'en-GB', 'en-US'];
  for (const lang of priorities) {
    const match = pool.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
    if (match) return match;
  }
  return pool[0];
}

function splitIntoSentences(text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]*\s*/g);
  return parts ? parts.map((p) => p.trim()).filter(Boolean) : [cleaned];
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef([]);
  const speakTokenRef = useRef(0);
  const audioRef = useRef(null);

  const stopAudioElement = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {
        // Ignore audio cleanup errors
      }
      audioRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices() || [];
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      speakTokenRef.current += 1;
      stopAudioElement();
      window.speechSynthesis.cancel();
    };
  }, [stopAudioElement]);

  const cancel = useCallback(() => {
    speakTokenRef.current += 1;
    setIsSpeaking(false);
    stopAudioElement();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [stopAudioElement]);

  const speakWithBrowserFallback = useCallback(
    (text, token, interviewer, { onStart, onEnd }) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        setIsSpeaking(false);
        onStart?.();
        setTimeout(() => {
          if (speakTokenRef.current === token) onEnd?.();
        }, 0);
        return;
      }

      window.speechSynthesis.cancel();
      const sentences = splitIntoSentences(text);
      if (sentences.length === 0) {
        setIsSpeaking(false);
        onStart?.();
        onEnd?.();
        return;
      }

      const availableVoices =
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
      const selectedVoice = pickVoice(availableVoices, interviewer);

      setIsSpeaking(true);
      let started = false;

      const speakSentence = (index) => {
        if (speakTokenRef.current !== token) return;

        if (index >= sentences.length) {
          setIsSpeaking(false);
          onEnd?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(sentences[index]);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang;
        } else {
          utterance.lang = 'en-IN';
        }
        utterance.rate = interviewer === 'aryan' ? 1.04 : interviewer === 'rohan' ? 0.98 : 1.0;
        utterance.pitch = interviewer === 'aryan' ? 0.96 : interviewer === 'rohan' ? 0.9 : 1.04;

        utterance.onstart = () => {
          if (speakTokenRef.current !== token) return;
          if (!started) {
            started = true;
            onStart?.();
          }
        };

        utterance.onend = () => {
          if (speakTokenRef.current !== token) return;
          speakSentence(index + 1);
        };

        utterance.onerror = () => {
          if (speakTokenRef.current !== token) return;
          setIsSpeaking(false);
          onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
      };

      speakSentence(0);
    },
    []
  );

  const speak = useCallback(
    async (text, { interviewer = 'aria', voiceMode = 'instant', onStart, onEnd } = {}) => {
      const token = ++speakTokenRef.current;
      stopAudioElement();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }

      const cleaned = String(text || '').trim();
      if (!cleaned) {
        setIsSpeaking(false);
        onStart?.();
        onEnd?.();
        return;
      }

      // Instant Voice: 0ms TTS delay using browser speechSynthesis
      if (voiceMode !== 'ai') {
        speakWithBrowserFallback(cleaned, token, interviewer, { onStart, onEnd });
        return;
      }

      setIsSpeaking(true);
      try {
        const res = await synthesizeSpeech({ text: cleaned, interviewer });
        if (speakTokenRef.current !== token) return;

        if (res?.audioBase64) {
          const audio = new Audio(
            `data:${res.mimeType || 'audio/wav'};base64,${res.audioBase64}`
          );
          audioRef.current = audio;

          audio.onplay = () => {
            if (speakTokenRef.current !== token) return;
            onStart?.();
          };
          audio.onended = () => {
            if (speakTokenRef.current !== token) return;
            audioRef.current = null;
            setIsSpeaking(false);
            onEnd?.();
          };
          audio.onerror = () => {
            if (speakTokenRef.current !== token) return;
            audioRef.current = null;
            speakWithBrowserFallback(cleaned, token, interviewer, { onStart, onEnd });
          };

          await audio.play();
          return;
        }
      } catch {
        // Fall back to browser speechSynthesis cleanly
      }

      if (speakTokenRef.current !== token) return;
      speakWithBrowserFallback(cleaned, token, interviewer, { onStart, onEnd });
    },
    [speakWithBrowserFallback, stopAudioElement]
  );

  return { speak, cancel, isSpeaking };
}
