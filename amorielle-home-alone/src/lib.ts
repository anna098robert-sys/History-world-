import timeline from './timeline.json';
import lipsync from './lipsync.json';

export const FPS = timeline.fps;
export type Line = {id: string; who: string; text: string; start: number; end: number};
export type SceneT = {id: string; name: string; mood: string; start: number; end: number; lines: Line[]};
export const SCENES = timeline.scenes as SceneT[];
export const sceneById = (id: string) => SCENES.find((s) => s.id === id)!;
const LIPS = lipsync as Record<string, number[]>;

/**
 * Scene-local helpers. `t` is seconds since the scene started.
 * `line(id)` gives a line's start/end in scene-local seconds.
 */
export const useSceneClock = (sceneId: string, frame: number) => {
  const sc = sceneById(sceneId);
  const t = frame / FPS;
  const abs = sc.start + t;
  const L = (id: string) => {
    const l = sc.lines.find((x) => x.id === id)!;
    return {start: l.start - sc.start, end: l.end - sc.start};
  };
  // index of the line that started most recently (−1 before the first line)
  let idx = -1;
  sc.lines.forEach((l, i) => {
    if (abs >= l.start - 0.05) idx = i;
  });
  const cur = idx >= 0 ? sc.lines[idx] : null;
  /** mouth openness for a character, from the voice's loudness envelope */
  const talk = (who: string) => {
    for (const l of sc.lines) {
      if (l.who !== who) continue;
      if (abs >= l.start && abs < l.end) {
        const env = LIPS[l.id] ?? [];
        const k = Math.floor((abs - l.start) * FPS);
        const v = env[k] ?? 0;
        return Math.min(1, v * 1.15);
      }
    }
    return 0;
  };
  const speaking = (who: string) => sc.lines.some((l) => l.who === who && abs >= l.start && abs < l.end);
  return {sc, t, abs, idx, cur, curId: cur?.id ?? '', L, talk, speaking, dur: sc.end - sc.start};
};
