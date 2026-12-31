"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, FlipHorizontal2, Hand, Play, Layers } from "lucide-react";
import { MC_TARGETS, type HwId } from "@/lib/lesson";
import { MicrobitStage, type CalloutAnchor } from "@/engine/microbitStage";

export default function MicrobitStageView({
  step,
  highlightHw,
  side,
  ledPattern,
  interactiveLeds,
  showCable,
  showDims,
  turntable,
  transferring,
  mcZoneStep,
  mcFeedback,
  onToggleLed,
  onPickHw,
  onFlipSide,
  onPickMcZone,
}: {
  step: number;
  highlightHw: HwId | null;
  side: "front" | "back";
  ledPattern: number[];
  interactiveLeds: boolean;
  showCable: boolean;
  showDims: boolean;
  turntable: boolean;
  transferring: boolean;
  mcZoneStep: number;
  mcFeedback: string;
  onToggleLed: (index: number) => void;
  onPickHw: (hw: HwId) => void;
  onFlipSide: (side: "front" | "back") => void;
  onPickMcZone: (zone: "sim" | "tool" | "work") => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<MicrobitStage | null>(null);
  const [callout, setCallout] = useState<CalloutAnchor | null>(null);
  const [dims, setDims] = useState<{ w: { x: number; y: number }; h: { x: number; y: number } } | null>(null);

  const litCount = ledPattern.filter(Boolean).length;

  const callbacksRef = useRef({ onToggleLed, onPickHw });
  callbacksRef.current = { onToggleLed, onPickHw };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const stage = new MicrobitStage(
      el,
      {
        step,
        highlightHw,
        side,
        ledPattern,
        interactiveLeds,
        showCable,
        showDims,
        turntable,
        transferring,
      },
      {
        onToggleLed: (idx) => callbacksRef.current.onToggleLed(idx),
        onPickHw: (hw) => callbacksRef.current.onPickHw(hw),
        onCallout: (a) => setCallout(a),
        onDimLabels: (d) => setDims(d),
      }
    );
    stageRef.current = stage;
    return () => {
      stage.dispose();
      stageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stageRef.current?.updateState({
      step,
      highlightHw,
      side,
      ledPattern,
      interactiveLeds,
      showCable,
      showDims,
      turntable,
      transferring,
    });
  }, [step, highlightHw, side, ledPattern, interactiveLeds, showCable, showDims, turntable, transferring]);

  return (
    <div className="stage-wrap">
      <div ref={containerRef} className="stage-canvas" />

      {/* Top-left context tag */}
      <div className="stage-top-left">
        <span className={`stage-tag ${interactiveLeds || transferring ? "live" : ""}`}>
          <Layers size={13} />
          {step === 6
            ? `Interactive 5×5 LEDs · ${litCount}/25 lit`
            : step === 12
              ? transferring
                ? "Transferring .hex → MICROBIT"
                : "USB Data Cable Ready"
              : step === 5
                ? `Hardware View · ${side === "front" ? "Front" : "Back"}`
                : step === 7
                  ? "MakeCode Workspace Tour"
                  : "BBC micro:bit V2 · 3D Line Art"}
        </span>
      </div>

      {/* Top-right view controls */}
      <div className="stage-top-right">
        <button
          type="button"
          className={`pill-btn ${side === "front" ? "live" : ""}`}
          onClick={() => onFlipSide("front")}
          aria-label="Front view"
        >
          Front
        </button>
        <button
          type="button"
          className={`pill-btn ${side === "back" ? "live" : ""}`}
          onClick={() => onFlipSide("back")}
          aria-label="Back view"
        >
          Back
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => stageRef.current?.resetView()}
          title="Reset camera angle"
          aria-label="Reset camera angle"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Projected callout pill on focused 3D hardware */}
      {callout && callout.visible && step !== 7 && (
        <div className="stage-callout" style={{ left: callout.x, top: callout.y }}>
          <span>{callout.label}</span>
          {callout.v2 && <span className="v2-mini">V2</span>}
        </div>
      )}

      {/* Hero drafting dimension labels */}
      {dims && showDims && (
        <>
          <div className="dim-label" style={{ left: dims.w.x, top: dims.w.y }}>
            52 mm
          </div>
          <div className="dim-label" style={{ left: dims.h.x, top: dims.h.y }}>
            42 mm
          </div>
        </>
      )}

      {/* Step 7 interactive MakeCode editor diagram */}
      {step === 7 && (
        <div className="mc-overlay">
          <div className="mc-overlay-bar">
            <span>Microsoft MakeCode · My First micro:bit</span>
            <span className="stage-tag live" style={{ height: 26 }}>
              {mcZoneStep >= 3 ? "All 3 zones found" : MC_TARGETS[Math.min(mcZoneStep, 2)].prompt}
            </span>
          </div>
          <div className="mc-overlay-grid">
            <button
              type="button"
              className={`mc-zone-btn ${mcZoneStep > 0 ? "done" : ""}`}
              onClick={() => onPickMcZone("sim")}
            >
              <span className="mc-zone-num">1</span>
              <div>
                <b style={{ display: "block", fontSize: 16, marginBottom: 4 }}>Simulator</b>
                <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
                  Shows a virtual micro:bit on screen so you can test your code right away.
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-3)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Play size={12} /> Click to select zone
              </span>
            </button>

            <button
              type="button"
              className={`mc-zone-btn ${mcZoneStep > 1 ? "done" : ""}`}
              onClick={() => onPickMcZone("tool")}
            >
              <span className="mc-zone-num">2</span>
              <div>
                <b style={{ display: "block", fontSize: 16, marginBottom: 4 }}>Blocks Toolbox</b>
                <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
                  Coloured categories: <b>Basic</b>, Input, Music, LED, Loops, Logic, Variables.
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-3)" }}>
                Click to select zone
              </span>
            </button>

            <button
              type="button"
              className={`mc-zone-btn ${mcZoneStep > 2 ? "done" : ""}`}
              onClick={() => onPickMcZone("work")}
            >
              <span className="mc-zone-num">3</span>
              <div>
                <b style={{ display: "block", fontSize: 16, marginBottom: 4 }}>Workspace</b>
                <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
                  The big coding canvas where you drag and snap blocks together in order.
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-3)" }}>
                Click to select zone
              </span>
            </button>
          </div>
          <div
            style={{
              padding: "10px 16px",
              borderTop: "1px solid var(--line)",
              background: "var(--page)",
              fontSize: 13,
              fontWeight: 700,
              color: mcZoneStep >= 3 ? "var(--ok)" : "var(--ink-2)",
            }}
          >
            {mcFeedback}
          </div>
        </div>
      )}

      {/* Bottom corner hints */}
      {step !== 7 && (
        <>
          <div className="stage-bottom-left">
            <span className="stage-hint">
              <Hand size={13} />
              {step === 6 ? "Click any 3D LED · Drag to orbit" : "Drag to orbit · Scroll to zoom"}
            </span>
          </div>
          <div className="stage-bottom-right">
            <span className="stage-hint">
              <FlipHorizontal2 size={13} />
              {side === "front" ? "Front face" : "Back face"}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
