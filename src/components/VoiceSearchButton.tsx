/**
 * VoiceSearchButton — microphone button that listens and returns transcript
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { voiceSearch } from '../lib/voiceSearch';

interface Props {
  onResult: (text: string) => void;
  onError?: (msg: string) => void;
  language?: string;
}

export default function VoiceSearchButton({ onResult, onError, language = 'en-IN' }: Props) {
  const [state, setState] = useState<'idle' | 'listening' | 'processing'>('idle');

  if (!voiceSearch.supported) return null;

  const toggle = () => {
    if (state === 'listening') {
      voiceSearch.stop();
      setState('idle');
      return;
    }

    setState('listening');
    voiceSearch.start((result, error) => {
      if (error) {
        setState('idle');
        onError?.(error);
        return;
      }
      if (result) {
        setState('processing');
        setTimeout(() => {
          onResult(result.transcript);
          setState('idle');
        }, 300);
      } else {
        setState('idle');
      }
    }, language);
  };

  return (
    <div className="relative">
      <motion.button
        onClick={toggle}
        whileTap={{ scale: 0.9 }}
        className={`relative flex h-11 w-11 items-center justify-center rounded-full transition ${
          state === 'listening'
            ? 'bg-sp-green text-black shadow-lg shadow-sp-green/40'
            : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
        }`}
        aria-label="Voice search"
      >
        {/* Ripple rings when listening */}
        <AnimatePresence>
          {state === 'listening' && (
            <>
              {[1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute inset-0 rounded-full border-2 border-sp-green"
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 2 + i * 0.5, opacity: 0 }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        {state === 'processing'
          ? <Loader2 size={18} className="animate-spin" />
          : state === 'listening'
          ? <MicOff size={18} />
          : <Mic size={18} />
        }
      </motion.button>

      {/* Tooltip */}
      <AnimatePresence>
        {state === 'listening' && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sp-800 px-3 py-1 text-[10px] font-bold text-white ring-1 ring-white/10"
          >
            Listening…
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
