import React, { useState, useEffect } from "react";
import { Mic, MicOff, AlertCircle } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  className?: string;
  placeholderText?: string;
}

export function VoiceInput({ onTranscript, className = "", placeholderText = "Dictate Title" }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    const SpeechRecognition = 
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
    }
  }, []);

  const handleVoiceInput = () => {
    const SpeechRecognition = 
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
      setSpeechError(null);
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsRecording(false);

      if (event.error === "no-speech") {
        // Quietly reset without mounting an alarming error banner
        return;
      }

      if (event.error === "network") {
        setSpeechError("Network speech recognition is restricted or temporarily offline in this frame. Please type manually.");
      } else if (event.error === "not-allowed" || event.error === "permission-denied") {
        setSpeechError("Microphone permission denied. Please allow mic access in your browser.");
      } else {
        setSpeechError(`Mic issue: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onTranscript(transcript);
      }
    };

    recognition.start();
  };

  if (!speechSupported) {
    return (
      <button
        type="button"
        disabled
        className={`w-12 h-12 flex items-center justify-center border-2 border-black bg-light-gray text-gray-400 cursor-not-allowed ${className}`}
        title="Voice input not supported in your browser"
      >
        <MicOff size={18} />
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleVoiceInput}
        className={`w-12 h-12 flex items-center justify-center border-2 border-black transition-all active:translate-y-0.5 ${
          isRecording 
            ? "bg-[#ff4e4e] text-white animate-pulse" 
            : "bg-[#c8f000] hover:bg-lime-500 text-black shadow-[2px_2px_0px_var(--black)]"
        } ${className}`}
        title={isRecording ? "Listening... Click to stop." : placeholderText}
      >
        <Mic size={18} className="stroke-[3]" />
      </button>
      {speechError && (
        <div className="absolute top-full left-0 mt-1 w-64 text-red-500 bg-white border-2 border-black p-2 text-[10px] font-mono shadow-[2px_2px_0px_var(--black)] z-30 flex items-center gap-1.5">
          <AlertCircle size={12} className="shrink-0 text-red-500" />
          <span>{speechError}</span>
        </div>
      )}
    </div>
  );
}
