import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildQuestionSpeechText,
  cancelBrowserSpeech,
  isSpeechSynthesisSupported,
  loadSpeechPreferences,
  normalizeSpeechRate,
  saveSpeechPreferences,
  selectPreferredEnglishVoice,
  splitTextIntoSpeechChunks,
  type SpeechRate,
} from '../engine/speech';
import type { ExamQuestion } from '../types/exam';

export interface UseSpeechSynthesisResult {
  supported: boolean;
  isSpeaking: boolean;
  rate: SpeechRate;
  readOptions: boolean;
  autoRead: boolean;
  voiceName: string;
  setRate: (rate: SpeechRate) => void;
  toggleReadOptions: () => void;
  toggleAutoRead: () => void;
  speak: (text: string) => void;
  stop: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisResult {
  const supported = isSpeechSynthesisSupported();

  const [prefs, setPrefs] = useState(() => loadSpeechPreferences());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceName, setVoiceName] = useState('');

  const rateRef = useRef<SpeechRate>(prefs.rate);
  rateRef.current = prefs.rate;

  const isSpeakingRef = useRef(false);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const runTokenRef = useRef(0);
  const chunksRef = useRef<string[]>([]);
  const chunkIndexRef = useRef(0);
  const startTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  // Keep strong references to in-flight utterances so browser GC cannot drop `onend`.
  const activeUtterancesRef = useRef<Set<SpeechSynthesisUtterance>>(new Set());

  const updateSpeakingState = useCallback((next: boolean) => {
    isSpeakingRef.current = next;
    if (mountedRef.current) {
      setIsSpeaking(next);
    }
  }, []);

  const clearPendingTimer = () => {
    if (startTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
  };

  const stop = useCallback(() => {
    runTokenRef.current += 1;
    clearPendingTimer();
    chunksRef.current = [];
    chunkIndexRef.current = 0;
    activeUtterancesRef.current.clear();
    cancelBrowserSpeech();
    updateSpeakingState(false);
  }, [updateSpeakingState]);

  const syncVoices = useCallback(() => {
    if (!supported) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      const chosen = selectPreferredEnglishVoice(voices);
      preferredVoiceRef.current = chosen;
      if (mountedRef.current) {
        setVoiceName(chosen?.name ?? '');
      }
    } catch {
      // Ignore transient browser errors when enumerating voices.
    }
  }, [supported]);

  useEffect(() => {
    mountedRef.current = true;
    if (!supported) {
      return () => {
        mountedRef.current = false;
      };
    }

    syncVoices();
    const synth = window.speechSynthesis;
    const handleVoicesChanged = () => syncVoices();

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handleVoicesChanged);
    } else if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = handleVoicesChanged;
    }

    const handlePageExit = () => {
      stop();
    };

    window.addEventListener('beforeunload', handlePageExit);
    window.addEventListener('pagehide', handlePageExit);

    return () => {
      mountedRef.current = false;
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', handleVoicesChanged);
      } else if ('onvoiceschanged' in synth && synth.onvoiceschanged === handleVoicesChanged) {
        synth.onvoiceschanged = null;
      }
      window.removeEventListener('beforeunload', handlePageExit);
      window.removeEventListener('pagehide', handlePageExit);
      stop();
    };
  }, [supported, syncVoices, stop]);

  const speakChunkAt = useCallback(
    (index: number, token: number, overrideRate?: SpeechRate) => {
      if (!supported || token !== runTokenRef.current || !mountedRef.current) return;

      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        activeUtterancesRef.current.clear();
        chunksRef.current = [];
        chunkIndexRef.current = 0;
        if (token === runTokenRef.current) {
          updateSpeakingState(false);
        }
        return;
      }

      const synth = window.speechSynthesis;
      if (!preferredVoiceRef.current && typeof synth.getVoices === 'function') {
        preferredVoiceRef.current = selectPreferredEnglishVoice(synth.getVoices());
      }

      chunkIndexRef.current = index;
      const utterance = new window.SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = 'en-US';
      utterance.rate = overrideRate ?? rateRef.current;
      if (preferredVoiceRef.current) {
        utterance.voice = preferredVoiceRef.current;
      }

      activeUtterancesRef.current.add(utterance);

      utterance.onend = () => {
        activeUtterancesRef.current.delete(utterance);
        if (token !== runTokenRef.current || !mountedRef.current) return;
        speakChunkAt(index + 1, token);
      };

      utterance.onerror = () => {
        activeUtterancesRef.current.delete(utterance);
        if (token !== runTokenRef.current || !mountedRef.current) return;
        chunksRef.current = [];
        chunkIndexRef.current = 0;
        updateSpeakingState(false);
      };

      try {
        if (synth.paused && typeof synth.resume === 'function') {
          synth.resume();
        }
        synth.speak(utterance);
      } catch {
        activeUtterancesRef.current.delete(utterance);
        if (token === runTokenRef.current) {
          chunksRef.current = [];
          chunkIndexRef.current = 0;
          updateSpeakingState(false);
        }
      }
    },
    [supported, updateSpeakingState],
  );

  const startSpeakingChunks = useCallback(
    (chunks: string[], startIndex: number, overrideRate?: SpeechRate) => {
      if (!supported) return;
      const synth = window.speechSynthesis;
      const wasBusy = Boolean(synth.speaking || synth.pending);

      runTokenRef.current += 1;
      const token = runTokenRef.current;
      clearPendingTimer();
      activeUtterancesRef.current.clear();
      cancelBrowserSpeech();

      if (chunks.length === 0 || startIndex >= chunks.length) {
        chunksRef.current = [];
        chunkIndexRef.current = 0;
        updateSpeakingState(false);
        return;
      }

      chunksRef.current = chunks;
      chunkIndexRef.current = startIndex;
      updateSpeakingState(true);

      if (wasBusy) {
        // Brief delay avoids Chrome/Edge dropping an utterance queued immediately after cancel().
        startTimerRef.current = window.setTimeout(() => {
          startTimerRef.current = null;
          speakChunkAt(startIndex, token, overrideRate);
        }, 50);
      } else {
        speakChunkAt(startIndex, token, overrideRate);
      }
    },
    [supported, speakChunkAt, updateSpeakingState],
  );

  const speak = useCallback(
    (text: string) => {
      if (!supported) return;
      const chunks = splitTextIntoSpeechChunks(text);
      startSpeakingChunks(chunks, 0);
    },
    [supported, startSpeakingChunks],
  );

  const setRate = useCallback(
    (nextRaw: SpeechRate) => {
      const nextRate = normalizeSpeechRate(nextRaw);
      rateRef.current = nextRate;
      setPrefs((prev) => {
        const updated = { ...prev, rate: nextRate };
        saveSpeechPreferences(updated);
        return updated;
      });

      if (chunksRef.current.length > 0 && isSpeakingRef.current) {
        startSpeakingChunks([...chunksRef.current], chunkIndexRef.current, nextRate);
      }
    },
    [startSpeakingChunks],
  );

  const toggleReadOptions = useCallback(() => {
    setPrefs((prev) => {
      const updated = { ...prev, readOptions: !prev.readOptions };
      saveSpeechPreferences(updated);
      return updated;
    });
  }, []);

  const toggleAutoRead = useCallback(() => {
    setPrefs((prev) => {
      const updated = { ...prev, autoRead: !prev.autoRead };
      saveSpeechPreferences(updated);
      return updated;
    });
  }, []);

  return {
    supported,
    isSpeaking,
    rate: prefs.rate,
    readOptions: prefs.readOptions,
    autoRead: prefs.autoRead,
    voiceName,
    setRate,
    toggleReadOptions,
    toggleAutoRead,
    speak,
    stop,
  };
}

export interface UseQuestionSpeechResult extends UseSpeechSynthesisResult {
  toggleSpeak: () => void;
}

/**
 * Shared question-scoped TTS controller for ExamRunner and ExamReviewView:
 * extracts structured text directly from the question, cancels on transition/inactivity,
 * and triggers Auto-read when moving between questions.
 */
export function useQuestionSpeech(
  question: ExamQuestion | undefined,
  questionKey: string,
  isActive: boolean,
): UseQuestionSpeechResult {
  const speech = useSpeechSynthesis();
  const { stop, speak, readOptions, autoRead, isSpeaking } = speech;

  const autoReadRef = useRef(autoRead);
  autoReadRef.current = autoRead;
  const readOptionsRef = useRef(readOptions);
  readOptionsRef.current = readOptions;
  const lastSeenKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isActive) {
      stop();
    }
  }, [isActive, stop]);

  useEffect(() => {
    if (!isActive || !question) {
      return;
    }

    const prevKey = lastSeenKeyRef.current;
    lastSeenKeyRef.current = questionKey;

    if (prevKey === null || prevKey === questionKey) {
      return;
    }

    if (autoReadRef.current) {
      const text = buildQuestionSpeechText(question, readOptionsRef.current);
      if (text) {
        speak(text);
        return;
      }
    }

    stop();
  }, [questionKey, question, isActive, stop, speak]);

  const toggleSpeak = useCallback(() => {
    if (!question) return;
    if (isSpeaking) {
      stop();
      return;
    }
    const text = buildQuestionSpeechText(question, readOptionsRef.current);
    if (text) {
      speak(text);
    }
  }, [question, isSpeaking, stop, speak]);

  return {
    ...speech,
    toggleSpeak,
  };
}
