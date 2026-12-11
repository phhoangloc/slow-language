"use client";

import { useEffect, useRef, useState } from "react";
import { List, Pause, Play, X } from "lucide-react";
import { type Cue, timeToSeconds } from "@/lib/dictation/cues";
import { NO_TIMING_MESSAGE } from "@/lib/dictation/messages";
import { useSentenceAudio } from "@/lib/dictation/use-sentence-audio";

/** Lower case, letters and digits only, single spaces: punctuation and case do not count. */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** The words of a sentence, lower case, without punctuation. */
function splitWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}

/**
 * Whether the typed text can be the start of the sentence: every finished word matches the next
 * word of the sentence, and the word being typed is the beginning of the next word.
 */
function isValidTyping(typed: string, sentence: string): boolean {
  const target = splitWords(sentence);
  const parts = typed.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  const partial = parts.pop() ?? "";
  const finished = parts.filter((word) => word !== "");
  if (finished.length > target.length) return false;
  if (finished.some((word, index) => word !== target[index])) return false;
  if (partial === "") return true;
  const next = target[finished.length];
  return next !== undefined && next.startsWith(partial);
}

/** Whether the typed text has every word of the sentence, in order and spelled right. */
function isCompleteTyping(typed: string, sentence: string): boolean {
  const written = splitWords(typed);
  const target = splitWords(sentence);
  return written.length === target.length && written.every((word, index) => word === target[index]);
}

/** Words that are finished in the text: a word counts once a separator follows it. */
function finishedWords(text: string): string[] {
  const parts = text.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  // The last piece is still being typed unless the text ends with a separator (then it is "").
  const done = parts[parts.length - 1] === "" ? parts : parts.slice(0, -1);
  return done.filter((word) => word !== "");
}

/** Reads text aloud with the browser's own voice (no API). A new call replaces the one still speaking. */
// Kept in a module variable so the browser does not drop it while it is being spoken.
let activeUtterance: SpeechSynthesisUtterance | null = null;

function speakText(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (text.trim() === "") return;
  const synth = window.speechSynthesis;
  // Cancelling right before speaking can silence the new utterance in some browsers,
  // so cancel only when something is still queued or speaking.
  if (synth.speaking || synth.pending) synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
  };
  activeUtterance = utterance;
  synth.speak(utterance);
}

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * A modal with the sentences of a created dictation (FR-97) and their play icons (FR-98). It closes
 * with its close button, with a click on the backdrop, and with Escape. Focus moves into the modal
 * when it opens. Closing unmounts the audio, so playback stops.
 */
export function SentenceModal({
  title,
  cues,
  audioSrc,
  onClose,
  autoPlay = false,
}: {
  title: string;
  cues: readonly Cue[] | null;
  audioSrc: string | null;
  onClose: () => void;
  autoPlay?: boolean;
}) {
  const onCloseRef = useRef(onClose);
  const togglePlayRef = useRef<() => void>(() => {});
  const { audioRef, audioHandlers } = useSentenceAudio();
  // The icon of the big button follows this state; the audio events and the button both update it.
  const [isPlaying, setIsPlaying] = useState(false);
  // Whether the second modal with all the sentences is open.
  const [listOpen, setListOpen] = useState(false);
  // The playback position in seconds; the subtitle shown is the cue that contains it.
  const [currentTime, setCurrentTime] = useState(0);
  const activeIndex = cues
    ? cues.findIndex(
        (cue) => currentTime >= timeToSeconds(cue.start) && currentTime < timeToSeconds(cue.end),
      )
    : -1;
  const activeCue = cues?.[activeIndex] ?? null;
  // Only one sentence is played: the first one, or the one picked in the list. Its times bound playback.
  const [segmentIndex, setSegmentIndex] = useState(0);
  const segmentCue = cues?.[segmentIndex] ?? null;
  const segmentStart = segmentCue ? timeToSeconds(segmentCue.start) : 0;
  const segmentEnd = segmentCue ? timeToSeconds(segmentCue.end) : 0;
  // What the user types for the sentence; the sentence is shown only when the typed text matches it.
  const [typed, setTyped] = useState("");
  const isMatch =
    segmentCue !== null &&
    normalizeText(typed) !== "" &&
    normalizeText(typed) === normalizeText(segmentCue.text);

  function playSentence(index: number) {
    const audio = audioRef.current;
    const cue = cues?.[index];
    if (!audio || !cue) return;
    setSegmentIndex(index);
    setTyped("");
    setListOpen(false);
    audio.currentTime = timeToSeconds(cue.start);
    audio.play().catch(() => {
      setIsPlaying(false);
    });
  }
  // The ring around the play button fills with the time of the sentence being played (0 % at its
  // start, 100 % at its end); it is empty between sentences.
  const cueStart = activeCue ? timeToSeconds(activeCue.start) : 0;
  const cueLength = activeCue ? timeToSeconds(activeCue.end) - cueStart : 0;
  const progressPercent =
    activeCue && cueLength > 0 ? Math.min(100, ((currentTime - cueStart) / cueLength) * 100) : 0;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      // Only the chosen sentence plays: start it again from its beginning if the position is outside it.
      if (segmentCue && (audio.currentTime < segmentStart || audio.currentTime >= segmentEnd)) {
        audio.currentTime = segmentStart;
      }
      setIsPlaying(true);
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      setIsPlaying(false);
      audio.pause();
    }
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    togglePlayRef.current = togglePlay;
  });

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      // Shift+Space plays or pauses, like the play button. It does not type a space.
      if (event.key === " " && event.shiftKey) {
        event.preventDefault();
        togglePlayRef.current();
        return;
      }
      if (event.key !== "Escape") return;
      // Escape closes the sentence list first, then the modal.
      if (listOpen) setListOpen(false);
      else onCloseRef.current();
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [listOpen]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sentence-modal-title"
        className="flex min-h-full w-full flex-col gap-4 bg-black p-12 text-white"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="flex h-max w-full items-start justify-between gap-4">
          <h2 id="sentence-modal-title" className="font-serif text-[22px] font-medium">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            title="Close"
            className="grid h-10 w-10 shrink-0 place-items-center text-white"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <div className="relative self-start">
          <button
            type="button"
            onClick={() => {
              setListOpen((open) => !open);
            }}
            disabled={!cues || cues.length === 0}
            aria-label="Show all sentences"
            title="Show all sentences"
            className="grid h-10 w-10 shrink-0 place-items-center text-white disabled:invisible"
          >
            <List size={24} aria-hidden="true" />
          </button>
          {listOpen && cues && cues.length > 0 ? (
            <div
              role="dialog"
              aria-label="All sentences"
              className="absolute top-full left-0 z-[60] mt-2 flex max-h-[60vh] w-[min(640px,90vw)] flex-col gap-4 overflow-y-auto border border-white/20 bg-black p-6 text-white"
            >
              <h2 className="font-serif text-[22px] font-medium">All sentences</h2>
              <ol className="flex flex-col divide-y divide-white/20 border-y border-white/20">
                {cues.map((cue, index) => (
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => {
                        playSentence(index);
                      }}
                      className="flex w-full flex-col gap-1 px-3 py-3 text-left transition-colors duration-200 hover:bg-white/10"
                    >
                      <span className="font-mono text-[12px] text-white/60">
                        {cue.start} → {cue.end}
                      </span>
                      <span className="font-serif text-[17px] leading-[1.6]">{cue.text}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
        {audioSrc ? (
          <audio
            ref={audioRef}
            preload="auto"
            autoPlay={autoPlay}
            src={audioSrc}
            className="hidden"
            onPlay={() => {
              audioHandlers.onPlay();
              setIsPlaying(true);
            }}
            onPause={() => {
              audioHandlers.onPause();
              setIsPlaying(false);
            }}
            onLoadedMetadata={(event) => {
              if (segmentCue) event.currentTarget.currentTime = segmentStart;
            }}
            onTimeUpdate={(event) => {
              const audio = event.currentTarget;
              audioHandlers.onTimeUpdate();
              setCurrentTime(audio.currentTime);
              // Stop at the end of the chosen sentence.
              if (segmentCue && audio.currentTime >= segmentEnd) audio.pause();
            }}
            onEnded={() => {
              audioHandlers.onEnded();
              setIsPlaying(false);
            }}
          />
        ) : null}
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 80 80" aria-hidden="true" className="absolute inset-0 -rotate-90">
              <circle
                cx="40"
                cy="40"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="3"
                className="stroke-white/30"
              />
              {/* Keyed by sentence: a new sentence starts from an empty ring, with no backward run. */}
              <circle
                key={activeIndex}
                cx="40"
                cy="40"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-white transition-[stroke-dashoffset] duration-300 ease-linear"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE * (1 - progressPercent / 100)}
              />
            </svg>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="absolute inset-0 grid place-items-center text-white"
            >
              {isPlaying ? (
                <Pause size={28} aria-hidden="true" />
              ) : (
                <Play size={28} aria-hidden="true" />
              )}
            </button>
          </div>
          {!cues || cues.length === 0 ? (
            <p className="font-serif text-[17px] italic">{NO_TIMING_MESSAGE}</p>
          ) : null}
        </div>
        {segmentCue ? (
          <div className="relative flex h-[3em] w-full items-center justify-center px-6 font-serif text-[22px] leading-snug text-white">
            {/* The typed text (or the full sentence once it matches) and a blinking underline caret are
                  drawn here; the input stays mounted and focused, and is transparent. */}
            <span aria-hidden="true" className="whitespace-pre">
              {isMatch ? segmentCue.text : typed}
            </span>
            <span
              aria-hidden="true"
              className="ml-px inline-block h-[1.1em] w-[0.5em] border-b-2 border-white animate-[caret-blink_1s_steps(1)_infinite]"
            />
            {/* Keyed by sentence: a new sentence remounts the box, so autoFocus focuses it again. */}
            <input
              key={segmentIndex}
              type="text"
              value={typed}
              onChange={(event) => {
                // A key is accepted only when it keeps the text on the next word of the sentence.
                const next = event.currentTarget.value;
                if (!isValidTyping(next, segmentCue.text)) return;
                setTyped(next);
                // Move on only when every word is typed right and a space is pressed after the last one.
                const spacePressed = /\s$/.test(next);
                if (
                  cues &&
                  segmentIndex + 1 < cues.length &&
                  spacePressed &&
                  isCompleteTyping(next, segmentCue.text)
                ) {
                  playSentence(segmentIndex + 1);
                }
              }}
              onKeyDown={(event) => {
                // Shift+Enter reads only the word that is to be typed now: the word being typed,
                // or the next one when the previous word is finished.
                if (event.key === "Enter" && event.shiftKey && segmentCue) {
                  event.preventDefault();
                  const nextWord = splitWords(segmentCue.text)[finishedWords(typed).length];
                  if (nextWord !== undefined) speakText(nextWord);
                }
              }}
              aria-label="Type the sentence you hear"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              className="absolute inset-0 h-full w-full cursor-text bg-transparent px-6 text-center text-transparent caret-transparent outline-none"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
