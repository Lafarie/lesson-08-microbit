"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  LayoutGrid,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  HW_MAP,
  INSTRUCTOR_CHECKLIST,
  IPO_ITEMS,
  MC_TARGETS,
  PATTERNS,
  QUIZ_DATA,
  SCHEDULE_ROWS,
  SCRATCH_MATCH_ITEMS,
  STEPS,
  buildScrollColumns,
  type HwId,
  type PatternKey,
} from "@/lib/lesson";
import { STORAGE_KEY, loadState, makeDefaultState, saveState, type LessonState } from "@/lib/store";
import MicrobitStageView from "./MicrobitStageView";
import StepContent, { type StepActions } from "./StepContent";

export default function LessonGuide() {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<LessonState>(() => makeDefaultState());
  const [dir, setDir] = useState(1);
  const [flashNext, setFlashNext] = useState(false);

  // Overlays & UI state
  const [showOverview, setShowOverview] = useState(false);
  const [showInstructor, setShowInstructor] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Transient interactive feedback & live 3D LED playback
  const [scratchFeedback, setScratchFeedback] = useState("Choose a meaning for each concept.");
  const [ipoFeedback, setIpoFeedback] = useState("Pick Input, Processing, or Output for each row.");
  const [mcFeedback, setMcFeedback] = useState("Click one of the three MakeCode zones above.");
  const [smilePattern, setSmilePattern] = useState<number[]>([...PATTERNS.heart]);
  const [smileFeedback, setSmileFeedback] = useState("Click 1. Show Heart first, then 2. Show Happy.");
  const [scrollPattern, setScrollPattern] = useState<number[]>([...PATTERNS.heart]);
  const [scrollStatus, setScrollStatus] = useState("Press Scroll to animate on the 3D board.");
  const [gcPattern, setGcPattern] = useState<number[]>([...PATTERNS.heart]);
  const [gcStatus, setGcStatus] = useState("Press Play to run your greeting card in 3D.");
  const [gcActiveBlock, setGcActiveBlock] = useState(0);
  const [transferring, setTransferring] = useState(true);
  const [quizFeedback, setQuizFeedback] = useState("Answer all 10 questions, then check score.");
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [certError, setCertError] = useState("");

  const timersRef = useRef<{ scroll: number | null; gc: number[]; toast: number | null }>({
    scroll: null,
    gc: [],
    toast: null,
  });

  const paneScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setState(loadState());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveState(state);
  }, [mounted, state]);

  const stopPlayback = useCallback(() => {
    if (timersRef.current.scroll !== null) {
      window.clearInterval(timersRef.current.scroll);
      timersRef.current.scroll = null;
    }
    timersRef.current.gc.forEach((t) => window.clearTimeout(t));
    timersRef.current.gc = [];
    setGcActiveBlock(0);
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (timersRef.current.toast !== null) window.clearTimeout(timersRef.current.toast);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopPlayback]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timersRef.current.toast !== null) window.clearTimeout(timersRef.current.toast);
    timersRef.current.toast = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const update = useCallback((patch: Partial<LessonState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const goStep = useCallback(
    (target: number, markDone?: number) => {
      const clamped = Math.max(1, Math.min(STEPS.length, target));
      stopPlayback();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
      }
      setState((prev) => {
        setDir(clamped >= prev.step ? 1 : -1);
        const completed =
          markDone && !prev.completed.includes(markDone)
            ? [...prev.completed, markDone]
            : prev.completed;
        const side: "front" | "back" =
          clamped === 12
            ? "back"
            : clamped === 5
              ? HW_MAP[prev.selectedHw].side
              : "front";
        return { ...prev, step: clamped, completed, side };
      });
      paneScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    },
    [stopPlayback]
  );

  // Keyboard navigation like Bygga
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (showOverview || showInstructor || showReset) {
        if (e.key === "Escape") {
          setShowOverview(false);
          setShowInstructor(false);
          setShowReset(false);
        }
        return;
      }
      if (e.key === "ArrowRight") goStep(state.step + 1, state.step);
      if (e.key === "ArrowLeft") goStep(state.step - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goStep, showInstructor, showOverview, showReset, state.step]);

  const toggleSpeak = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Read-aloud is not supported in this browser.");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const meta = STEPS[state.step - 1];
    const utter = new SpeechSynthesisUtterance(`${meta.title}. ${meta.speech}`);
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [showToast, speaking, state.step]);

  const playScrollSequence = useCallback(
    (word: string, onFrame: (frame: number[]) => void, onStatus: (s: string) => void, onDone?: () => void) => {
      const clean = word.trim() || "HELLO";
      const cols = buildScrollColumns(clean);
      let offset = 0;
      onStatus(`Scrolling "${clean}" on the 3D LED display…`);
      timersRef.current.scroll = window.setInterval(() => {
        const frame = new Array<number>(25).fill(0);
        for (let c = 0; c < 5; c++) {
          const col = cols[(offset + c) % cols.length];
          for (let r = 0; r < 5; r++) frame[r * 5 + c] = col[r];
        }
        onFrame(frame);
        offset++;
        if (offset > cols.length) {
          if (timersRef.current.scroll !== null) {
            window.clearInterval(timersRef.current.scroll);
            timersRef.current.scroll = null;
          }
          onFrame([...PATTERNS.heart]);
          onDone?.();
        }
      }, 115);
    },
    []
  );

  const actions: StepActions = useMemo(
    () => ({
      update,
      setScratchMatch: (i, val) =>
        setState((prev) => ({ ...prev, scratchMatches: { ...prev.scratchMatches, [i]: val } })),
      checkScratchMatch: () => {
        let ok = 0;
        SCRATCH_MATCH_ITEMS.forEach((item, i) => {
          if (state.scratchMatches[i] === item.ans) ok++;
        });
        setScratchFeedback(
          ok === 5
            ? "5/5! You remember all your Scratch superpowers."
            : `${ok} of 5 matched — check your dropdowns and try again.`
        );
      },
      resetScratchMatch: () => {
        update({ scratchMatches: {} });
        setScratchFeedback("Choose a meaning for each concept.");
      },
      scratchFeedback,
      setIpoMatch: (i, val) =>
        setState((prev) => ({ ...prev, ipoMatches: { ...prev.ipoMatches, [i]: val } })),
      checkIpo: () => {
        let ok = 0;
        IPO_ITEMS.forEach((item, i) => {
          if (state.ipoMatches[i] === item.ans) ok++;
        });
        setIpoFeedback(
          ok === 3
            ? "3/3! Input → Processing → Output mastered."
            : `${ok} of 3 right. Hint: Button = Input, Code = Processing, Heart = Output.`
        );
      },
      resetIpo: () => {
        update({ ipoMatches: {} });
        setIpoFeedback("Pick Input, Processing, or Output for each row.");
      },
      ipoFeedback,
      pickHw: (hw: HwId) => {
        const info = HW_MAP[hw];
        setState((prev) => ({ ...prev, selectedHw: hw, side: info.side }));
      },
      applyPreset: (p: PatternKey) => update({ ledGrid: [...PATTERNS[p]] }),
      fillLeds: () => update({ ledGrid: new Array(25).fill(1) }),
      clearLeds: () => update({ ledGrid: new Array(25).fill(0) }),
      smileFeedback,
      runSmile: (which) => {
        setSmilePattern([...PATTERNS[which]]);
        if (which === "heart") {
          update({ smileStep: 1 });
          setSmileFeedback("Step 1 done! Now click 2. Show Happy.");
        } else {
          setSmileFeedback(
            state.smileStep >= 1
              ? "Challenge complete! Heart first, Smiley face next."
              : "Smiley face shown! Click 1. Show Heart to compare."
          );
        }
      },
      playScroll: (override) => {
        stopPlayback();
        const word = (override ?? state.scrollWord) || "HELLO";
        playScrollSequence(word, setScrollPattern, setScrollStatus, () => {
          setScrollStatus(`Finished scrolling "${word}". Click again to replay.`);
        });
      },
      scrollStatus,
      runGreetingCard: () => {
        stopPlayback();
        const icon1 = state.gcIcon1;
        const icon2 = state.gcIcon2;
        const msg = state.gcMsg || "HELLO";
        setGcActiveBlock(1);
        setGcPattern([...PATTERNS[icon1]]);
        setGcStatus(`Step 1: show icon (${icon1}) — pausing 1000 ms…`);

        timersRef.current.gc.push(
          window.setTimeout(() => {
            setGcActiveBlock(2);
            setGcPattern([...PATTERNS[icon2]]);
            setGcStatus(`Step 2: show icon (${icon2}) — pausing 1000 ms…`);
          }, 1000)
        );

        timersRef.current.gc.push(
          window.setTimeout(() => {
            setGcActiveBlock(3);
            playScrollSequence(
              msg,
              setGcPattern,
              () => setGcStatus(`Step 3: show string "${msg}"…`),
              () => {
                setGcActiveBlock(0);
                setGcStatus("Greeting Card finished! Click Play to watch again.");
              }
            );
          }, 2000)
        );
      },
      gcStatus,
      gcActiveBlock,
      toggleTransfer: () => setTransferring((v) => !v),
      transferring,
      pickQuiz: (i, j) =>
        setState((prev) => ({
          ...prev,
          quiz: { ...prev.quiz, [i]: j },
          quizSubmitted: false,
        })),
      submitQuiz: () => {
        const count = Object.keys(state.quiz).length;
        if (count < QUIZ_DATA.length) {
          setQuizFeedback(`Please answer all 10 questions first (${count}/10 answered).`);
          showToast("Answer all 10 questions first.");
          return;
        }
        const score = Object.entries(state.quiz).filter(
          ([i, a]) => Number(a) === QUIZ_DATA[Number(i)].ans
        ).length;
        update({ quizSubmitted: true });
        setQuizScore(score);
        setQuizFeedback(
          score >= 8
            ? "Amazing job! You mastered Lesson 08."
            : score >= 5
              ? "Great effort! Review the feedback above to polish any tricky ones."
              : "Good try! Check the feedback above and try again."
        );
      },
      resetQuiz: () => {
        update({ quiz: {}, quizSubmitted: false });
        setQuizScore(null);
        setQuizFeedback("Answer all 10 questions, then check score.");
      },
      quizFeedback,
      quizScore,
      printCert: () => {
        if (!state.studentName.trim()) {
          setCertError("Please enter the student name before printing.");
          return;
        }
        setCertError("");
        window.print();
      },
      certError,
    }),
    [
      certError,
      gcActiveBlock,
      gcStatus,
      ipoFeedback,
      playScrollSequence,
      quizFeedback,
      quizScore,
      scratchFeedback,
      scrollStatus,
      showToast,
      smileFeedback,
      state.gcIcon1,
      state.gcIcon2,
      state.gcMsg,
      state.ipoMatches,
      state.quiz,
      state.scratchMatches,
      state.scrollWord,
      state.smileStep,
      state.studentName,
      stopPlayback,
      transferring,
      update,
    ]
  );

  const handleToggleLed = useCallback((index: number) => {
    setState((prev) => {
      const next = [...prev.ledGrid];
      next[index] = next[index] ? 0 : 1;
      return { ...prev, ledGrid: next };
    });
  }, []);

  const handlePickHwFromStage = useCallback((hw: HwId) => {
    setState((prev) => ({
      ...prev,
      selectedHw: hw,
      side: HW_MAP[hw].side,
    }));
  }, []);

  const handlePickMcZone = useCallback(
    (zone: "sim" | "tool" | "work") => {
      const idx = Math.min(state.mcZoneStep, 2);
      if (zone === MC_TARGETS[idx].key) {
        const nextStep = Math.min(3, state.mcZoneStep + 1);
        update({ mcZoneStep: nextStep });
        setMcFeedback(
          nextStep >= 3
            ? "Spot on! You found Simulator, Blocks Toolbox, and Workspace."
            : "Correct! Now try the next prompt above."
        );
      } else {
        setMcFeedback("Not quite — read the description inside each zone and try again.");
      }
    },
    [state.mcZoneStep, update]
  );

  const currentMeta = STEPS[state.step - 1];
  const minutesLeft = STEPS.slice(state.step - 1).reduce((sum, s) => sum + s.minutes, 0);

  // Active LED pattern on the 3D stage
  const activeLedPattern = useMemo(() => {
    if (state.step === 6) return state.ledGrid;
    if (state.step === 9) return smilePattern;
    if (state.step === 10) return scrollPattern;
    if (state.step === 11) return gcPattern;
    if (state.step === 14) return [...PATTERNS.star];
    if (state.step === 4) return [...PATTERNS.arrow];
    return [...PATTERNS.heart];
  }, [gcPattern, scrollPattern, smilePattern, state.ledGrid, state.step]);

  const badgeCount =
    (state.completed.includes(5) || state.s3Ans === true ? 1 : 0) +
    (state.ledGrid.some(Boolean) && state.completed.includes(6) ? 1 : 0) +
    (state.mcZoneStep >= 3 || state.completed.includes(8) ? 1 : 0) +
    (state.step === 14 || (state.quizSubmitted && (quizScore ?? 0) >= 7) ? 1 : 0);

  const handleNextClick = () => {
    if (state.step === STEPS.length) {
      goStep(1);
      return;
    }
    setFlashNext(true);
    window.setTimeout(() => setFlashNext(false), 180);
    goStep(state.step + 1, state.step);
  };

  const resetAll = () => {
    stopPlayback();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(makeDefaultState());
    setQuizScore(null);
    setScratchFeedback("Choose a meaning for each concept.");
    setIpoFeedback("Pick Input, Processing, or Output for each row.");
    setMcFeedback("Click one of the three MakeCode zones above.");
    setShowReset(false);
    showToast("Lesson 08 restarted.");
  };

  return (
    <div className="guide">
      {/* Topbar (Bygga 68px shell) */}
      <header className="topbar">
        <div className="tb-brand">
          <button
            type="button"
            className="brand-mark"
            onClick={() => goStep(1)}
            title="Back to start"
          >
            mb
          </button>
          <div className="tb-title">
            <b>MICRO:BIT</b>
            <span>Lesson 08 · AJAX STEM Academy</span>
          </div>
        </div>

        <div className="tb-progress">
          <div className="seg-track" aria-label="Lesson progress">
            {STEPS.map((s) => (
              <button
                key={s.index}
                type="button"
                className={`seg ${
                  s.index === state.step
                    ? "active"
                    : state.completed.includes(s.index)
                      ? "done"
                      : ""
                }`}
                title={`${s.index}. ${s.short}`}
                aria-label={`Go to step ${s.index}: ${s.short}`}
                onClick={() => goStep(s.index)}
              />
            ))}
          </div>
          <span className="tb-step-text">
            {state.step}/{STEPS.length}
          </span>
        </div>

        <div className="badge-pill hide-sm" title="Unlocked badges">
          <Award size={14} /> {badgeCount}/4
        </div>

        <div className="tb-actions">
          <button
            type="button"
            className={`icon-btn ${speaking ? "live" : ""}`}
            onClick={toggleSpeak}
            title={speaking ? "Stop reading" : "Read step aloud"}
            aria-label={speaking ? "Stop reading" : "Read step aloud"}
          >
            {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setShowOverview(true)}
            aria-label="All steps overview"
          >
            <LayoutGrid size={14} />
            <span className="hide-sm">Steps</span>
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setShowInstructor(true)}
            aria-label="Instructor guide"
          >
            <BookOpen size={14} />
            <span className="hide-sm">Guide</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowReset(true)}
            title="Restart lesson"
            aria-label="Restart lesson"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </header>

      {/* Main split pane */}
      <main className="guide-main">
        {/* Left: 3D line-art sheet */}
        <section className="sheet" aria-label="Interactive 3D micro:bit diagram">
          <MicrobitStageView
            step={state.step}
            highlightHw={state.step === 5 ? state.selectedHw : null}
            side={state.side}
            ledPattern={activeLedPattern}
            interactiveLeds={state.step === 6}
            showCable={state.step === 12}
            showDims={state.step === 1}
            turntable={state.step === 1 || state.step === 14}
            transferring={state.step === 12 && transferring}
            mcZoneStep={state.mcZoneStep}
            mcFeedback={mcFeedback}
            onToggleLed={handleToggleLed}
            onPickHw={handlePickHwFromStage}
            onFlipSide={(side) => update({ side })}
            onPickMcZone={handlePickMcZone}
          />
        </section>

        {/* Right: Step instructions & activities */}
        <aside className="panel" aria-label="Step instructions">
          <div className="pane">
            <div className="pane-scroll" ref={paneScrollRef}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={state.step}
                  initial={{ opacity: 0, x: 18 * dir }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 * dir }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <header className="pane-head">
                    <div className="step-meta">
                      <span className="eyebrow">
                        Step {state.step} of {STEPS.length} · {currentMeta.eyebrow}
                      </span>
                      <span className="time-pill">
                        <Clock size={12} />
                        {minutesLeft} min left
                      </span>
                    </div>
                    <h1 className="step-title">{currentMeta.title}</h1>
                    <p className="sub">{currentMeta.subtitle}</p>
                  </header>

                  <StepContent state={state} actions={actions} />
                </motion.div>
              </AnimatePresence>
            </div>

            <footer className="pane-foot">
              <button
                type="button"
                className="btn round"
                disabled={state.step === 1}
                onClick={() => goStep(state.step - 1)}
                aria-label="Previous step"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                className={`btn primary big ${flashNext ? "flash" : ""}`}
                onClick={handleNextClick}
              >
                <span>
                  {state.step === STEPS.length ? "Back to start" : "Done, next step"}
                </span>
                {state.step === STEPS.length ? <RotateCcw size={17} /> : <ArrowRight size={18} />}
              </button>
            </footer>
          </div>
        </aside>
      </main>

      {/* Steps Overview Drawer */}
      {showOverview && (
        <div className="backdrop" onClick={() => setShowOverview(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>All 14 Steps</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowOverview(false)}
                aria-label="Close steps drawer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body">
              <div className="overview-grid">
                {STEPS.map((s) => {
                  const isActive = s.index === state.step;
                  const isDone = state.completed.includes(s.index);
                  return (
                    <button
                      key={s.index}
                      type="button"
                      className={`ov-tile ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
                      onClick={() => {
                        goStep(s.index);
                        setShowOverview(false);
                      }}
                    >
                      <span className="ov-num">
                        {isDone && !isActive ? <Check size={13} /> : s.index}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <b style={{ display: "block", fontSize: 13.5 }}>{s.short}</b>
                        <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{s.minutes} min</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Parent / Instructor Guide Drawer */}
      {showInstructor && (
        <div className="backdrop" onClick={() => setShowInstructor(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>Parent / Instructor Guide</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowInstructor(false)}
                aria-label="Close instructor guide"
              >
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body stack">
              <div className="mini-card">
                <h3>Equipment &amp; preparation</h3>
                <p>
                  • Computer, laptop, or tablet with a modern browser
                  <br />• Access to <b>makecode.microbit.org</b>
                  <br />• Optional: BBC micro:bit (V1 or V2), battery pack, and a{" "}
                  <b>data-capable</b> micro-USB cable
                </p>
              </div>
              <div className="mini-card white">
                <h3>Outcomes &amp; common difficulties</h3>
                <p>
                  Students explain physical computing, identify V1 vs V2 hardware, use{" "}
                  <code>on start</code>, <code>show icon</code>, <code>pause</code>, and{" "}
                  <code>show string</code>, and build a Digital Greeting Card. Watch for charge-only
                  USB cables and blocks dropped outside <code>on start</code>.
                </p>
              </div>
              <div className="mini-card white">
                <h3>Suggested 90-minute schedule</h3>
                <table className="data-table">
                  <tbody>
                    {SCHEDULE_ROWS.map(([label, dur]) => (
                      <tr key={label}>
                        <td>{label}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{dur}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mini-card white">
                <h3 style={{ marginBottom: 8 }}>Assessment checklist</h3>
                <div className="checklist">
                  {INSTRUCTOR_CHECKLIST.map((item, i) => (
                    <label key={item} className="check-row">
                      <input
                        type="checkbox"
                        checked={state.instChecks.includes(i)}
                        onChange={() =>
                          setState((prev) => ({
                            ...prev,
                            instChecks: prev.instChecks.includes(i)
                              ? prev.instChecks.filter((x) => x !== i)
                              : [...prev.instChecks, i],
                          }))
                        }
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Restart confirmation modal */}
      {showReset && (
        <div className="backdrop center" onClick={() => setShowReset(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>Restart Lesson 08?</h2>
            <p style={{ margin: "0 0 18px", color: "var(--ink-2)", fontSize: 14 }}>
              This clears saved progress, LED drawings, quiz scores, and reflection notes for this
              lesson.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="btn soft" onClick={() => setShowReset(false)}>
                Keep progress
              </button>
              <button type="button" className="btn danger" onClick={resetAll}>
                Yes, restart
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
