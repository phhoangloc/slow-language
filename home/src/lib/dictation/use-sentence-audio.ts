"use client";

import { useRef, useState } from "react";
import { type Cue, timeToSeconds } from "@/lib/dictation/cues";

/**
 * Plays one sentence at a time from an audio element (FR-86, FR-98). A click on a sentence plays it
 * from its start and pauses at its end; a click on the playing sentence pauses it, and a click on
 * the paused one resumes it. The hook returns the handlers for the audio element to place on it.
 */
export function useSentenceAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  // The end time of the sentence being played, or null when no sentence is being played.
  const segmentEnd = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  function toggleSentence(cue: Cue, index: number) {
    const audio = audioRef.current;
    if (!audio) return;
    if (index === activeIndex && audio.paused && segmentEnd.current !== null) {
      void audio.play();
      return;
    }
    if (index === activeIndex && !audio.paused) {
      audio.pause();
      return;
    }
    segmentEnd.current = timeToSeconds(cue.end);
    setActiveIndex(index);
    audio.currentTime = timeToSeconds(cue.start);
    void audio.play();
  }

  function clear() {
    segmentEnd.current = null;
    setActiveIndex(null);
  }

  const audioHandlers = {
    onPlay: () => {
      setPlaying(true);
    },
    onPause: () => {
      setPlaying(false);
    },
    onTimeUpdate: () => {
      const audio = audioRef.current;
      const end = segmentEnd.current;
      if (audio && end !== null && audio.currentTime >= end) {
        audio.pause();
        segmentEnd.current = null;
      }
    },
    onEnded: clear,
  };

  return { audioRef, activeIndex, playing, toggleSentence, audioHandlers };
}
