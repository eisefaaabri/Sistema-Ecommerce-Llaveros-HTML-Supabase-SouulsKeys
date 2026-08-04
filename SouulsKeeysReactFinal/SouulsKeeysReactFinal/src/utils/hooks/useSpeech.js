import { useCallback, useEffect, useRef, useState } from 'react';

const SPEECH_LANG = 'es-EC';
const MAX_MAIN_CHARS = 8000;

/** Detiene cualquier lectura activa (compartido entre todos los controles de voz). */
export function cancelAllSpeech() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function textoLegibleMain() {
  const main = document.querySelector('main');
  if (!main) return 'SouulsKeys.';
  const raw = main.innerText.replace(/\s+/g, ' ').trim();
  const corto = raw.length > MAX_MAIN_CHARS ? `${raw.slice(0, MAX_MAIN_CHARS)}…` : raw;
  return `SouulsKeys. ${corto}`;
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const utteranceRef = useRef(null);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      cancelAllSpeech();
      setSpeaking(false);
    };
  }, []);

  const stop = useCallback(() => {
    cancelAllSpeech();
    utteranceRef.current = null;
    setSpeaking(false);
  }, []);

  const runSpeak = useCallback((text) => {
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = SPEECH_LANG;
    utterance.rate = 0.95;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const spanishVoice =
      voices.find((v) => v.lang.startsWith('es')) ?? voices.find((v) => v.lang.includes('es'));
    if (spanishVoice) utterance.voice = spanishVoice;

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    utteranceRef.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    (text) => {
      if (!supported || !text.trim()) return;
      stop();

      const trimmed = text.trim();
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) {
        const onVoices = () => {
          window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
          runSpeak(trimmed);
        };
        window.speechSynthesis.addEventListener('voiceschanged', onVoices);
        return;
      }
      runSpeak(trimmed);
    },
    [supported, stop, runSpeak],
  );

  const speakMainContent = useCallback(() => {
    speak(textoLegibleMain());
  }, [speak]);

  return { supported, speaking, speak, speakMainContent, stop };
}
