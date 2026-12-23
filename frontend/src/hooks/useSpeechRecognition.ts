import { useState } from "react";

type RecognitionAlternative = { transcript: string };
type RecognitionResult = ArrayLike<RecognitionAlternative>;
type RecognitionEvent = Event & { results: ArrayLike<RecognitionResult> };
type RecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  start: () => void;
};
type RecognitionConstructor = new () => RecognitionInstance;

declare global {
  interface Window {
    webkitSpeechRecognition?: RecognitionConstructor;
    SpeechRecognition?: RecognitionConstructor;
  }
}

export default function useSpeechRecognition() {
  const [listening, setListening] = useState(false);

  const startListening = (
    onResult: (text: string) => void
  ) => {

    const SpeechRecognitionConstructor =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      alert("Speech recognition not supported.");
      return;
    }

    const recognition = new SpeechRecognitionConstructor();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onresult = (event: RecognitionEvent) => {
      const transcript =
        event.results[0][0].transcript;

      onResult(transcript);
    };

    recognition.start();
  };

  return {
    listening,
    startListening,
  };
}
