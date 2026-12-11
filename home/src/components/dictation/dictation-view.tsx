"use client";

import { getApiBaseUrl } from "@/lib/config/env";
import { parseCues } from "@/lib/dictation/cues";
import { NO_TIMING_MESSAGE } from "@/lib/dictation/messages";
import { useSentenceAudio } from "@/lib/dictation/use-sentence-audio";
import type { PublicDictationDetail } from "@/types/api";
import { SentenceList } from "./sentence-list";

/**
 * One saved dictation: its name, the audio player and the sentences (FR-96). A click on a sentence
 * plays that part of the audio and pauses at its end (FR-86, FR-98). A dictation with no timing has
 * the player but no sentences to click.
 */
export function DictationView({ dictation }: { dictation: PublicDictationDetail }) {
  const { audioRef, activeIndex, playing, toggleSentence, audioHandlers } = useSentenceAudio();
  const cues = parseCues(dictation.subtitle);
  const src = `${getApiBaseUrl()}${dictation.fileUrl}`;

  return (
    <article className="mx-auto flex w-full max-w-[680px] flex-col gap-8 px-6 py-16">
      <h1 className="font-serif text-[36px] leading-[1.15] font-medium">{dictation.name}</h1>
      <audio
        ref={audioRef}
        controls
        preload="metadata"
        src={src}
        className="w-full"
        {...audioHandlers}
      />
      {cues && cues.length > 0 ? (
        <SentenceList
          cues={cues}
          activeIndex={activeIndex}
          playing={playing}
          onSelect={toggleSentence}
        />
      ) : (
        <p className="font-serif text-[17px] text-muted italic">{NO_TIMING_MESSAGE}</p>
      )}
    </article>
  );
}
