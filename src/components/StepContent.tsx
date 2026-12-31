"use client";

import {
  Check,
  ExternalLink,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Usb,
  AlertTriangle,
  Award,
} from "lucide-react";
import {
  HW_LIST,
  HW_MAP,
  IPO_ITEMS,
  MC_TARGETS,
  QUIZ_DATA,
  SCRATCH_MATCH_ITEMS,
  SCRATCH_MEANINGS,
  TROUBLESHOOT_ROWS,
  type HwId,
  type PatternKey,
} from "@/lib/lesson";
import type { LessonState } from "@/lib/store";

export interface StepActions {
  update: (patch: Partial<LessonState>) => void;
  setScratchMatch: (i: number, val: string) => void;
  checkScratchMatch: () => void;
  resetScratchMatch: () => void;
  scratchFeedback: string;
  setIpoMatch: (i: number, val: string) => void;
  checkIpo: () => void;
  resetIpo: () => void;
  ipoFeedback: string;
  pickHw: (hw: HwId) => void;
  applyPreset: (p: PatternKey) => void;
  fillLeds: () => void;
  clearLeds: () => void;
  smileFeedback: string;
  runSmile: (which: "heart" | "happy") => void;
  playScroll: (word?: string) => void;
  scrollStatus: string;
  runGreetingCard: () => void;
  gcStatus: string;
  gcActiveBlock: number;
  toggleTransfer: () => void;
  transferring: boolean;
  pickQuiz: (i: number, j: number) => void;
  submitQuiz: () => void;
  resetQuiz: () => void;
  quizFeedback: string;
  quizScore: number | null;
  printCert: () => void;
  certError: string;
}

export default function StepContent({
  state,
  actions,
}: {
  state: LessonState;
  actions: StepActions;
}) {
  const { step } = state;

  if (step === 1) {
    return (
      <div className="stack">
        <div className="callout-note">
          <Sparkles size={16} style={{ flex: "none", marginTop: 2 }} />
          <div>
            <b>Inventor Guide:</b> Meet a tiny pocket computer that can light up, scroll messages,
            and respond to the real world.
          </div>
        </div>
        <div className="mini-card">
          <h3>Today&apos;s mission</h3>
          <p>
            In Module 1 you coded characters on a screen with Scratch. Now you control a real
            electronic board and build <b>My First micro:bit — Digital Greeting Card</b>.
          </p>
        </div>
        <div className="grid-2">
          <div className="mini-card white">
            <h3>You will learn</h3>
            <p>
              • micro:bit hardware (V1 &amp; V2)
              <br />• 5×5 LED matrix lab
              <br />• Microsoft MakeCode blocks
            </p>
          </div>
          <div className="mini-card white">
            <h3>Equipment</h3>
            <p>
              • Browser + MakeCode
              <br />• Built-in 3D simulator
              <br />• Optional: micro:bit &amp; USB data cable
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="stack">
        <div className="grid-3">
          <div className="mini-card">
            <h3>Coding</h3>
            <p>Clear step-by-step instructions.</p>
          </div>
          <div className="mini-card">
            <h3>Block</h3>
            <p>Puzzle pieces that snap together.</p>
          </div>
          <div className="mini-card">
            <h3>Order</h3>
            <p>Runs top to bottom like a recipe.</p>
          </div>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Match each concept</h3>
          <div className="stack" style={{ gap: 7 }}>
            {SCRATCH_MATCH_ITEMS.map((item, i) => (
              <div key={item.concept} className="match-row">
                <b>
                  {i + 1}. {item.concept}
                </b>
                <select
                  className="select"
                  value={state.scratchMatches[i] ?? ""}
                  onChange={(e) => actions.setScratchMatch(i, e.target.value)}
                >
                  <option value="">Choose meaning…</option>
                  {SCRATCH_MEANINGS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button type="button" className="btn primary" onClick={actions.checkScratchMatch}>
              Check matches
            </button>
            <button type="button" className="btn soft" onClick={actions.resetScratchMatch}>
              Reset
            </button>
          </div>
          <div className={`status-line ${actions.scratchFeedback.startsWith("5/5") ? "ok" : ""}`}>
            {actions.scratchFeedback}
          </div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="stack">
        <div className="grid-3">
          <div className="mini-card">
            <h3>Computer</h3>
            <p>Big screen, keyboard, mouse.</p>
          </div>
          <div className="mini-card">
            <h3>Tablet</h3>
            <p>Touch screen and mobile apps.</p>
          </div>
          <div className="mini-card accent">
            <h3>micro:bit</h3>
            <p>Tiny board with LEDs, buttons &amp; sensors.</p>
          </div>
        </div>

        <div className="callout-note ok">
          <Check size={16} style={{ flex: "none", marginTop: 2 }} />
          <div>
            <b>Physical computing:</b> using code to control or interact with real-world electronic
            devices.
          </div>
        </div>

        <div className="mini-card white">
          <h3>Future inventions</h3>
          <p>
            Auto night light · Digital name badge · Step counter · Classroom noise meter · Small
            electronic game
          </p>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Quick check: Is a micro:bit a programmable computer?</h3>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={`btn ${state.s3Ans === true ? "accent" : "outline"}`}
              onClick={() => actions.update({ s3Ans: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={`btn ${state.s3Ans === false ? "accent" : "outline"}`}
              onClick={() => actions.update({ s3Ans: false })}
            >
              No
            </button>
          </div>
          {state.s3Ans === true && (
            <div className="status-line ok">Correct! It has a processor and runs your code.</div>
          )}
          {state.s3Ans === false && (
            <div className="status-line warn">
              Not quite. Small as it is, the micro:bit runs code — so yes, it is a computer.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div className="stack">
        <div className="grid-3">
          <div className="mini-card">
            <h3>1. Input</h3>
            <p>Info received (Button A).</p>
          </div>
          <div className="mini-card">
            <h3>2. Processing</h3>
            <p>Running your instructions.</p>
          </div>
          <div className="mini-card">
            <h3>3. Output</h3>
            <p>Result shown (LED heart).</p>
          </div>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Sort each example</h3>
          <div className="stack" style={{ gap: 7 }}>
            {IPO_ITEMS.map((item, i) => (
              <div key={item.label} className="match-row">
                <b>{item.label}</b>
                <select
                  className="select"
                  value={state.ipoMatches[i] ?? ""}
                  onChange={(e) => actions.setIpoMatch(i, e.target.value)}
                >
                  <option value="">Choose stage…</option>
                  <option value="Input">Input</option>
                  <option value="Processing">Processing</option>
                  <option value="Output">Output</option>
                </select>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button type="button" className="btn primary" onClick={actions.checkIpo}>
              Check answers
            </button>
            <button type="button" className="btn soft" onClick={actions.resetIpo}>
              Reset
            </button>
          </div>
          <div className={`status-line ${actions.ipoFeedback.startsWith("3/3") ? "ok" : ""}`}>
            {actions.ipoFeedback}
          </div>
        </div>
      </div>
    );
  }

  if (step === 5) {
    const active = HW_MAP[state.selectedHw] ?? HW_MAP.leds;
    return (
      <div className="stack">
        <div className="callout-note plain">
          <AlertTriangle size={15} style={{ flex: "none", marginTop: 2 }} />
          <div>
            <b>V1 vs V2:</b> Both share LEDs, Buttons A &amp; B, Processor, USB, Pins,
            Accelerometer, and Compass. <b>V2</b> adds the Microphone, Speaker, and Touch Logo.
          </div>
        </div>

        <div className="mini-card accent">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <h3 style={{ margin: 0 }}>
              {active.number}. {active.title}
            </h3>
            {active.v2 && <span className="v2-mini">V2 ONLY</span>}
          </div>
          <p style={{ marginTop: 6 }}>
            <b>Where:</b> {active.loc}
            <br />
            <b>Does:</b> {active.desc}
            <br />
            <b>Example:</b> {active.ex}
          </p>
        </div>

        <div className="grid-2">
          {HW_LIST.map((hw) => (
            <button
              key={hw.id}
              type="button"
              className={`hw-chip ${state.selectedHw === hw.id ? "active" : ""}`}
              onClick={() => actions.pickHw(hw.id)}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                <span className="hw-num">{hw.number}</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {hw.short}
                </span>
              </span>
              {hw.v2 && <span className="v2-mini">V2</span>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 6) {
    const lit = state.ledGrid.filter(Boolean).length;
    return (
      <div className="stack">
        <div className="mini-card accent">
          <h3>{lit} of 25 LEDs lit</h3>
          <p>
            Click individual squares directly on the <b>3D board</b> to draw pixels, or test a
            preset shape below.
          </p>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Presets</h3>
          <div className="grid-2">
            <button type="button" className="btn outline" onClick={() => actions.applyPreset("heart")}>
              Heart
            </button>
            <button type="button" className="btn outline" onClick={() => actions.applyPreset("happy")}>
              Smiley face
            </button>
            <button type="button" className="btn outline" onClick={() => actions.applyPreset("arrow")}>
              Arrow
            </button>
            <button type="button" className="btn outline" onClick={() => actions.applyPreset("letterA")}>
              Letter A
            </button>
            <button type="button" className="btn outline" onClick={() => actions.applyPreset("star")}>
              Star
            </button>
            <button type="button" className="btn soft" onClick={actions.fillLeds}>
              Fill all
            </button>
          </div>
          <button
            type="button"
            className="btn soft"
            style={{ width: "100%", marginTop: 8 }}
            onClick={actions.clearLeds}
          >
            <RotateCcw size={14} /> Clear all
          </button>
        </div>

        <div className="mini-card">
          <h3>Try it</h3>
          <p>
            Press <b>Clear all</b>, then click the 3D LED matrix to design your own star, diamond,
            or first initial.
          </p>
        </div>
      </div>
    );
  }

  if (step === 7) {
    return (
      <div className="stack">
        <div className="mini-card white">
          <h3>Open Microsoft MakeCode</h3>
          <p style={{ marginBottom: 10 }}>
            MakeCode is the free block-based editor where we build micro:bit programs.
          </p>
          <a
            className="btn primary"
            href="https://makecode.microbit.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open makecode.microbit.org <ExternalLink size={14} />
          </a>
        </div>

        <div className="mini-card accent">
          <h3>
            {state.mcZoneStep >= 3
              ? "All 3 zones identified"
              : MC_TARGETS[Math.min(state.mcZoneStep, 2)].prompt}
          </h3>
          <p>Click the matching zone on the big editor diagram to the left.</p>
        </div>

        <div className="callout-note plain">
          <div>
            Today we focus on the blue <b>Basic</b> category inside the Blocks Toolbox.
          </div>
        </div>
      </div>
    );
  }

  if (step === 8) {
    return (
      <div className="stack">
        <div className="mc-stack">
          <div className="mc-cap">MakeCode · Basic (Blue)</div>
          <div className="mc-block">on start</div>
          <div className="mc-indent">
            <div className="mc-block active-step">
              show icon <span className="mc-pill">Heart</span>
            </div>
          </div>
        </div>

        <div className="mini-card white">
          <h3>Follow these 6 steps</h3>
          <p>
            <b>1.</b> Open <code>makecode.microbit.org</code>
            <br />
            <b>2.</b> Click <b>New Project</b> → name it <b>My First micro:bit</b>
            <br />
            <b>3.</b> Locate the blue <code>on start</code> block
            <br />
            <b>4.</b> Drag <code>show icon</code> from <b>Basic</b>
            <br />
            <b>5.</b> Snap it inside <code>on start</code> and pick <b>Heart</b>
            <br />
            <b>6.</b> Check the simulator — the glowing red heart matches our 3D board!
          </p>
        </div>
      </div>
    );
  }

  if (step === 9) {
    return (
      <div className="stack">
        <div className="grid-2">
          <div className="mc-stack">
            <div className="mc-cap">Example 1</div>
            <div className="mc-block">on start</div>
            <div className="mc-indent">
              <div className="mc-block">
                show icon <span className="mc-pill">Heart</span>
              </div>
            </div>
          </div>
          <div className="mc-stack">
            <div className="mc-cap">Example 2</div>
            <div className="mc-block">on start</div>
            <div className="mc-indent">
              <div className="mc-block">
                show icon <span className="mc-pill">Happy</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Challenge: Heart first, Smiley second</h3>
          <div className="grid-2">
            <button type="button" className="btn outline" onClick={() => actions.runSmile("heart")}>
              1. Show Heart
            </button>
            <button type="button" className="btn accent" onClick={() => actions.runSmile("happy")}>
              2. Show Happy
            </button>
          </div>
          <div className={`status-line ${actions.smileFeedback.includes("complete") ? "ok" : ""}`}>
            {actions.smileFeedback}
          </div>
        </div>
      </div>
    );
  }

  if (step === 10) {
    const presets = ["HELLO", "WELCOME", "AJAX", "FRIEND"];
    return (
      <div className="stack">
        <div className="mc-stack">
          <div className="mc-cap">MakeCode · Scrolling Text</div>
          <div className="mc-block">on start</div>
          <div className="mc-indent">
            <div className="mc-block active-step">
              show string <span className="mc-pill">&quot;{state.scrollWord}&quot;</span>
            </div>
          </div>
        </div>

        <div className="mini-card white">
          <label className="field-label" htmlFor="scrollInput">
            Type a short greeting (max 10 letters)
          </label>
          <input
            id="scrollInput"
            className="input"
            maxLength={10}
            value={state.scrollWord}
            onChange={(e) => {
              const cleaned = e.target.value.toUpperCase().replace(/[^A-Z !]/g, "").slice(0, 10);
              actions.update({ scrollWord: cleaned });
            }}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {presets.map((w) => (
              <button
                key={w}
                type="button"
                className="btn soft"
                style={{ height: 32, padding: "0 12px", fontSize: 12 }}
                onClick={() => {
                  actions.update({ scrollWord: w });
                  actions.playScroll(w);
                }}
              >
                {w}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn primary"
            style={{ width: "100%", marginTop: 10 }}
            onClick={() => actions.playScroll()}
          >
            <Play size={14} /> Scroll on 3D board
          </button>
          <div className="status-line">{actions.scrollStatus}</div>
        </div>
      </div>
    );
  }

  if (step === 11) {
    const labelMap: Record<PatternKey, string> = {
      heart: "Heart",
      happy: "Happy",
      arrow: "Arrow",
      letterA: "Letter A",
      star: "Star",
    };
    return (
      <div className="stack">
        <div className="mc-stack">
          <div className="mc-cap">Project: Digital Greeting Card</div>
          <div className="mc-block">on start</div>
          <div className="mc-indent">
            <div className={`mc-block ${actions.gcActiveBlock === 1 ? "active-step" : ""}`}>
              show icon <span className="mc-pill">{labelMap[state.gcIcon1]}</span>
            </div>
            <div className={`mc-block ${actions.gcActiveBlock === 1 ? "active-step" : ""}`}>
              pause (ms) <span className="mc-pill">1000</span>
            </div>
            <div className={`mc-block ${actions.gcActiveBlock === 2 ? "active-step" : ""}`}>
              show icon <span className="mc-pill">{labelMap[state.gcIcon2]}</span>
            </div>
            <div className={`mc-block ${actions.gcActiveBlock === 2 ? "active-step" : ""}`}>
              pause (ms) <span className="mc-pill">1000</span>
            </div>
            <div className={`mc-block ${actions.gcActiveBlock === 3 ? "active-step" : ""}`}>
              show string <span className="mc-pill">&quot;{state.gcMsg || "HELLO"}&quot;</span>
            </div>
          </div>
        </div>

        <button type="button" className="btn accent" style={{ width: "100%" }} onClick={actions.runGreetingCard}>
          <Play size={15} /> Play Greeting Card on 3D board
        </button>
        <div className={`status-line ${actions.gcStatus.includes("finished") ? "ok" : ""}`}>
          {actions.gcStatus}
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Personalise your card</h3>
          <div className="grid-2">
            <div>
              <label className="field-label" htmlFor="gc1">
                First icon
              </label>
              <select
                id="gc1"
                className="select"
                value={state.gcIcon1}
                onChange={(e) => actions.update({ gcIcon1: e.target.value as PatternKey })}
              >
                <option value="heart">Heart</option>
                <option value="arrow">Arrow</option>
                <option value="letterA">Letter A</option>
                <option value="star">Star</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="gc2">
                Second icon
              </label>
              <select
                id="gc2"
                className="select"
                value={state.gcIcon2}
                onChange={(e) => actions.update({ gcIcon2: e.target.value as PatternKey })}
              >
                <option value="happy">Happy</option>
                <option value="heart">Heart</option>
                <option value="arrow">Arrow</option>
                <option value="star">Star</option>
              </select>
            </div>
          </div>
          <label className="field-label" htmlFor="gcMsg" style={{ marginTop: 8 }}>
            Greeting message
          </label>
          <input
            id="gcMsg"
            className="input"
            maxLength={10}
            value={state.gcMsg}
            onChange={(e) => {
              const cleaned = e.target.value.toUpperCase().replace(/[^A-Z !]/g, "").slice(0, 10);
              actions.update({ gcMsg: cleaned });
            }}
          />
        </div>
      </div>
    );
  }

  if (step === 12) {
    return (
      <div className="stack">
        <button
          type="button"
          className={`btn ${actions.transferring ? "accent" : "primary"}`}
          style={{ width: "100%" }}
          onClick={actions.toggleTransfer}
        >
          <Usb size={15} />
          {actions.transferring ? "Stop .hex transfer preview" : "Preview .hex USB transfer"}
        </button>

        <div className="mini-card white">
          <h3>6 transfer steps</h3>
          <p>
            <b>1.</b> Plug in a <b>USB data cable</b>
            <br />
            <b>2.</b> Open your finished MakeCode project
            <br />
            <b>3.</b> Click <b>Download</b>
            <br />
            <b>4.</b> Save the <code>.hex</code> firmware file
            <br />
            <b>5.</b> Drag it onto the <b>MICROBIT</b> drive (yellow back LED blinks)
            <br />
            <b>6.</b> Unplug safely and test!
          </p>
        </div>

        <div className="callout-note">
          <AlertTriangle size={15} style={{ flex: "none", marginTop: 2 }} />
          <div>
            Charge-only USB cables carry power but no data. No board? Everything works right in the
            MakeCode simulator.
          </div>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 4 }}>Troubleshooting</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Problem</th>
                <th>Fix</th>
              </tr>
            </thead>
            <tbody>
              {TROUBLESHOOT_ROWS.map(([p, f]) => (
                <tr key={p}>
                  <td>
                    <b>{p}</b>
                  </td>
                  <td>{f}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (step === 13) {
    return (
      <div className="stack">
        {QUIZ_DATA.map((item, i) => {
          const picked = state.quiz[i];
          const show = state.quizSubmitted && picked !== undefined;
          return (
            <div key={item.q} className="mini-card white">
              <h3 style={{ fontSize: 13.5, marginBottom: 8 }}>{item.q}</h3>
              <div className="stack" style={{ gap: 6 }}>
                {item.opts.map((opt, j) => (
                  <button
                    key={opt}
                    type="button"
                    className={`choice-btn ${
                      show && picked === j
                        ? j === item.ans
                          ? "correct"
                          : "wrong"
                        : picked === j
                          ? "selected"
                          : ""
                    }`}
                    onClick={() => actions.pickQuiz(i, j)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {show && (
                <div className={`status-line ${picked === item.ans ? "ok" : "warn"}`}>
                  {picked === item.ans ? "✓ " : ""}
                  {item.fb}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn primary" style={{ flex: 1 }} onClick={actions.submitQuiz}>
            Check final score
          </button>
          <button type="button" className="btn soft" onClick={actions.resetQuiz}>
            Reset
          </button>
        </div>

        <div className={`mini-card ${actions.quizScore !== null && actions.quizScore >= 7 ? "ok" : "accent"}`}>
          <h3>{actions.quizScore === null ? "Score: Not submitted" : `Score: ${actions.quizScore} / 10`}</h3>
          <p>{actions.quizFeedback}</p>
        </div>

        <div className="mini-card white">
          <h3 style={{ marginBottom: 8 }}>Reflection notes</h3>
          <div className="stack" style={{ gap: 8 }}>
            <div>
              <label className="field-label" htmlFor="r1">
                1. Favourite part of today&apos;s lesson?
              </label>
              <textarea
                id="r1"
                className="textarea"
                value={state.refl.r1}
                onChange={(e) => actions.update({ refl: { ...state.refl, r1: e.target.value } })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="r2">
                2. Which micro:bit part interested you most?
              </label>
              <textarea
                id="r2"
                className="textarea"
                value={state.refl.r2}
                onChange={(e) => actions.update({ refl: { ...state.refl, r2: e.target.value } })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="r3">
                3. What did you create?
              </label>
              <textarea
                id="r3"
                className="textarea"
                value={state.refl.r3}
                onChange={(e) => actions.update({ refl: { ...state.refl, r3: e.target.value } })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="r4">
                4. What would you build next?
              </label>
              <textarea
                id="r4"
                className="textarea"
                value={state.refl.r4}
                onChange={(e) => actions.update({ refl: { ...state.refl, r4: e.target.value } })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Step 14: Mission Complete & Printable Certificate
  const quizCorrect = Object.entries(state.quiz).filter(
    ([i, a]) => Number(a) === QUIZ_DATA[Number(i)]?.ans
  ).length;
  const badges = [
    { name: "micro:bit Explorer", unlocked: state.completed.includes(5) || state.s3Ans === true },
    { name: "LED Artist", unlocked: state.ledGrid.some(Boolean) && state.completed.includes(6) },
    { name: "MakeCode Beginner", unlocked: state.mcZoneStep >= 3 || state.completed.includes(8) },
    { name: "Digital Inventor", unlocked: state.step === 14 || (state.quizSubmitted && quizCorrect >= 7) },
  ];

  return (
    <div className="stack">
      <div className="callout-note ok">
        <Award size={16} style={{ flex: "none", marginTop: 2 }} />
        <div>
          You completed Lesson 08 — physical computing, micro:bit V1/V2 hardware, 5×5 LEDs,
          MakeCode blocks, and your Digital Greeting Card!
        </div>
      </div>

      <div className="grid-2">
        {badges.map((b) => (
          <div key={b.name} className={`badge-card ${b.unlocked ? "unlocked" : ""}`}>
            <Award size={20} />
            <b>{b.name}</b>
            <span>{b.unlocked ? "Unlocked" : "Keep exploring"}</span>
          </div>
        ))}
      </div>

      <div className="mini-card white hide-print">
        <h3 style={{ marginBottom: 8 }}>Certificate details</h3>
        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="cStudent">
              Student name (required)
            </label>
            <input
              id="cStudent"
              className="input"
              placeholder="Enter student name"
              value={state.studentName}
              onChange={(e) => actions.update({ studentName: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="cInst">
              Instructor
            </label>
            <input
              id="cInst"
              className="input"
              placeholder="AJAX STEM Instructor"
              value={state.instructorName}
              onChange={(e) => actions.update({ instructorName: e.target.value })}
            />
          </div>
        </div>
        <label className="field-label" htmlFor="cDate" style={{ marginTop: 8 }}>
          Date
        </label>
        <input
          id="cDate"
          type="date"
          className="input"
          value={state.certDate}
          onChange={(e) => actions.update({ certDate: e.target.value })}
        />
      </div>

      <div className="certificate-box">
        <div className="cert-kicker">AJAX STEM ACADEMY</div>
        <div className="cert-heading">Certificate of Completion</div>
        <p style={{ margin: "4px 0", fontSize: 13 }}>This certifies that</p>
        <div className="cert-name">{state.studentName.trim() || "Enter Student Name"}</div>
        <p style={{ margin: "12px 0 6px", fontSize: 13.5 }}>
          completed <b>Lesson 08 · Meet the micro:bit — Your First Tiny Computer</b>
        </p>
        <p style={{ margin: 0, fontSize: 12, color: "var(--ink-2)" }}>
          Date: <b>{state.certDate}</b> · Instructor:{" "}
          <b>{state.instructorName.trim() || "AJAX STEM Instructor"}</b>
        </p>
      </div>

      <button type="button" className="btn primary hide-print" style={{ width: "100%" }} onClick={actions.printCert}>
        <Printer size={15} /> Print certificate
      </button>
      {actions.certError && <div className="status-line warn hide-print">{actions.certError}</div>}
    </div>
  );
}
