"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { FiMic, FiMicOff, FiAlertCircle } from "react-icons/fi";
import styles from "./AudioRecorder.module.css";

interface Props {
  onTranscript: (text: string) => void;
}

export default function AudioRecorder({ onTranscript }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [supported, setSupported] = useState(true);
  const [interim, setInterim] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }
    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = "en-US";

    recog.onresult = (e: any) => {
      let final = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          final += transcript + " ";
        } else {
          interimText += transcript;
        }
      }
      if (final) {
        onTranscript(final);
      }
      setInterim(interimText);
    };

    recog.onerror = () => {
      setIsRecording(false);
    };

    recog.onend = () => {
      setIsRecording(false);
      setInterim("");
    };

    recognitionRef.current = recog;
  }, [onTranscript]);

  const toggle = useCallback(() => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  }, [isRecording]);

  if (!supported) {
    return (
      <div className={styles.unsupported}>
        <FiAlertCircle size={16} />
        Speech recognition not supported in this browser. Use Chrome.
      </div>
    );
  }

  return (
    <div className={styles.recorder}>
      <button
        className={`${styles.micBtn} ${isRecording ? styles.recording : ""}`}
        onClick={toggle}
        title={isRecording ? "Stop Recording" : "Start Recording"}
      >
        {isRecording ? <FiMicOff size={20} /> : <FiMic size={20} />}
        {isRecording && <span className={styles.pulse} />}
      </button>
      <div className={styles.label}>
        {isRecording ? (
          <span className={styles.liveLabel}>
            <span className={styles.liveDot} />
            Recording...
          </span>
        ) : (
          "Click to start recording"
        )}
      </div>
      {interim && <div className={styles.interim}>{interim}</div>}
    </div>
  );
}
