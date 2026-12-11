"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { playbackPercent } from "@/lib/dictation/playback";

const RADIUS = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface DictationPlayButtonProps {
  /** The dictation name, used in the button label. */
  name: string;
  /** Address of the mp3 (`fileUrl` with the API base). */
  src: string;
}

/**
 * Play and pause button for one dictation (FR-83). A circle around the button fills with the
 * playback position; the icon shows pause while the audio plays. Each button has its own audio.
 */
export function DictationPlayButton({ name, src }: DictationPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [percent, setPercent] = useState(0);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }

  return (
    <div className="relative h-12 w-12 shrink-0">
      <svg viewBox="0 0 36 36" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          className="stroke-neutral-300"
        />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-accent"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
        />
      </svg>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${name}` : `Play ${name}`}
        className="absolute inset-0 grid place-items-center text-neutral-900"
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
      <audio
        ref={audioRef}
        preload="none"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setPercent(0);
        }}
        onTimeUpdate={(event) =>
          setPercent(playbackPercent(event.currentTarget.currentTime, event.currentTarget.duration))
        }
      />
    </div>
  );
}
