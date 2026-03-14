"use client";

import { LoaderCircle, Mic, MicOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

type VoiceButtonProps = {
  fieldName: string;
  onTranscript: (text: string, fieldName: string) => void;
};

type SpeechRecognitionResultLike = {
  transcript: string;
};

type SpeechRecognitionAlternativeLike = {
  0: SpeechRecognitionResultLike;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: SpeechRecognitionAlternativeLike[];
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionLike;

export function VoiceButton({ fieldName, onTranscript }: VoiceButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef<string>("");

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  async function requestServerTranscript() {
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.set("field_name", fieldName);

      const response = await fetch("/api/voice", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as { transcript?: string } | null;

      if (!response.ok || !data?.transcript) {
        toast.error("Unable to transcribe voice note.");
        return;
      }

      onTranscript(data.transcript, fieldName);
      toast.success("Voice note added.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleClick() {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const browserWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructorLike;
      webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
    };

    const SpeechRecognitionCtor =
      typeof window !== "undefined"
        ? (browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition)
        : null;

    if (!SpeechRecognitionCtor) {
      await requestServerTranscript();
      return;
    }

    transcriptRef.current = "";
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let transcript = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index][0]?.transcript ?? "";
      }

      transcriptRef.current = transcript.trim();
    };

    recognition.onerror = () => {
      setIsRecording(false);
      toast.error("Microphone access failed. Using fallback transcription.");
      void requestServerTranscript();
    };

    recognition.onend = () => {
      setIsRecording(false);

      if (transcriptRef.current) {
        onTranscript(transcriptRef.current, fieldName);
        toast.success("Voice note added.");
        return;
      }

      void requestServerTranscript();
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }

  return (
    <Button type="button" variant="soft" onClick={handleClick} disabled={isUploading}>
      {isUploading ? <LoaderCircle className="size-4 animate-spin" /> : isRecording ? <MicOff className="size-4" /> : <Mic className="size-4" />}
      {isUploading ? "Uploading..." : isRecording ? "Stop Recording" : "Voice Note"}
    </Button>
  );
}
