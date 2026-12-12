/**
 * Voice search using Web Speech API
 */

export interface VoiceSearchResult {
  transcript: string;
  confidence: number;
}

type Callback = (result: VoiceSearchResult | null, error?: string) => void;

class VoiceSearchEngine {
  private recognition: any = null;
  private listening = false;

  get supported(): boolean {
    return typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }

  get isListening(): boolean {
    return this.listening;
  }

  start(onResult: Callback, language = 'en-IN') {
    if (!this.supported) {
      onResult(null, 'Voice search is not supported on this browser');
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SR();
    this.recognition.lang = language;
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;
    this.recognition.continuous = false;

    this.recognition.onresult = (e: any) => {
      const result = e.results[0][0];
      this.listening = false;
      onResult({ transcript: result.transcript, confidence: result.confidence });
    };

    this.recognition.onerror = (e: any) => {
      this.listening = false;
      if (e.error === 'not-allowed') {
        onResult(null, 'Microphone permission denied');
      } else if (e.error === 'no-speech') {
        onResult(null, 'No speech detected — try again');
      } else {
        onResult(null, `Voice error: ${e.error}`);
      }
    };

    this.recognition.onend = () => {
      this.listening = false;
    };

    try {
      this.recognition.start();
      this.listening = true;
    } catch (err) {
      this.listening = false;
      onResult(null, 'Could not start voice recognition');
    }
  }

  stop() {
    try {
      this.recognition?.stop();
    } catch {}
    this.listening = false;
  }
}

export const voiceSearch = new VoiceSearchEngine();
