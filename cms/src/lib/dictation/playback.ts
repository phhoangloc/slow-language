/**
 * Share of the audio that has played, from 0 to 100 (FR-83). Returns 0 while the duration is not
 * known yet, so the progress circle stays empty instead of showing NaN.
 */
export function playbackPercent(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  if (!Number.isFinite(currentTime)) return 0;
  return Math.min(100, Math.max(0, (currentTime / duration) * 100));
}
