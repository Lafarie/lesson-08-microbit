import type { HwId, PatternKey } from "./lesson";

export interface LessonState {
  step: number;
  completed: number[];
  scratchMatches: Record<number, string>;
  s3Ans: boolean | null;
  ipoMatches: Record<number, string>;
  selectedHw: HwId;
  side: "front" | "back";
  ledGrid: number[];
  mcZoneStep: number;
  smileStep: number;
  scrollWord: string;
  gcIcon1: PatternKey;
  gcIcon2: PatternKey;
  gcMsg: string;
  quiz: Record<number, number>;
  quizSubmitted: boolean;
  refl: { r1: string; r2: string; r3: string; r4: string };
  studentName: string;
  instructorName: string;
  certDate: string;
  instChecks: number[];
}

export const STORAGE_KEY = "ajax_bygga_lesson_08_microbit_v1";

export function makeDefaultState(): LessonState {
  return {
    step: 1,
    completed: [],
    scratchMatches: {},
    s3Ans: null,
    ipoMatches: {},
    selectedHw: "leds",
    side: "front",
    ledGrid: [
      0, 1, 0, 1, 0,
      1, 1, 1, 1, 1,
      1, 1, 1, 1, 1,
      0, 1, 1, 1, 0,
      0, 0, 1, 0, 0,
    ],
    mcZoneStep: 0,
    smileStep: 0,
    scrollWord: "HELLO",
    gcIcon1: "heart",
    gcIcon2: "happy",
    gcMsg: "HELLO",
    quiz: {},
    quizSubmitted: false,
    refl: { r1: "", r2: "", r3: "", r4: "" },
    studentName: "",
    instructorName: "",
    certDate: new Date().toISOString().slice(0, 10),
    instChecks: [],
  };
}

export function loadState(): LessonState {
  const fallback = makeDefaultState();
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LessonState>;
    const merged: LessonState = {
      ...fallback,
      ...parsed,
      refl: { ...fallback.refl, ...(parsed.refl ?? {}) },
    };
    if (!Array.isArray(merged.ledGrid) || merged.ledGrid.length !== 25) {
      merged.ledGrid = fallback.ledGrid;
    }
    if (!Array.isArray(merged.completed)) merged.completed = [];
    if (!Array.isArray(merged.instChecks)) merged.instChecks = [];
    merged.step = Math.max(1, Math.min(14, Number(merged.step) || 1));
    return merged;
  } catch {
    return fallback;
  }
}

export function saveState(state: LessonState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
