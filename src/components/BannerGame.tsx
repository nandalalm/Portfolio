"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HudState, LastTrain } from "@/game/lastTrain";

const BEST_KEY = "lastTrainBest";

const readBest = () => {
  try {
    const v = Number(localStorage.getItem(BEST_KEY));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
};

/**
 * Play button + overlay for the "last train" game on the banner. The game
 * code is only downloaded when Play is pressed.
 */
export default function BannerGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<LastTrain | null>(null);
  const [open, setOpen] = useState(false);
  const [hud, setHud] = useState<HudState | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const [isBest, setIsBest] = useState(false);

  const onHud = useCallback((h: HudState) => {
    setHud(h);
    if (h.status === "won") {
      const prev = readBest();
      const record = prev === null || h.time < prev;
      if (record) {
        try {
          localStorage.setItem(BEST_KEY, h.time.toFixed(2));
        } catch {
          /* not saved in private mode */
        }
      }
      setIsBest(record);
      setBest(record ? h.time : prev);
    } else if (h.status === "ready") {
      setIsBest(false);
    }
  }, []);

  const play = async () => {
    setBest(readBest());
    setOpen(true);
    document.documentElement.dataset.playing = "";
    if (!game.current) {
      const { LastTrain } = await import("@/game/lastTrain");
      if (!canvas.current) return;
      game.current = new LastTrain(canvas.current, onHud);    } else {
      game.current.reset();
    }
    canvas.current?.focus();
  };

  const close = () => {
    delete document.documentElement.dataset.playing;
    game.current?.destroy();
    game.current = null;
    setOpen(false);
    setHud(null);
  };

  // Controls while the game is open: Space / ↑ / W jump, Esc closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        const g = game.current;
        if (!g || hud?.status === "won" || hud?.status === "lost") return;
        e.preventDefault(); // don't scroll the page
        g.jump();
      }
    };
    const onVisibility = () => (document.hidden ? game.current?.pause() : game.current?.resume());
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [open, hud?.status]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.playing;
      game.current?.destroy();
    },
    [],
  );

  const status = hud?.status;
  const over = status === "won" || status === "lost";
  const chip =
    "pointer-events-auto rounded-md border border-white/20 bg-black/55 px-2 py-1 font-pixel text-[0.6875rem] text-white backdrop-blur-sm sm:text-xs";

  return (
    <>
      <canvas
        ref={canvas}
        tabIndex={-1}
        aria-label="Last train game. Press Space or tap to jump."
        onPointerDown={(e) => {
          if (over) return;
          e.preventDefault();
          game.current?.jump();
        }}
        className={`pixelated absolute inset-0 z-10 size-full touch-none outline-none ${open ? "" : "hidden"}`}
      />

      {!open && (
        <button
          type="button"
          onClick={play}
          className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/55 px-2.5 py-1.5 font-pixel text-xs text-white backdrop-blur-sm transition-colors hover:border-[#f3b25a] hover:text-[#f3b25a] sm:bottom-3 sm:right-3 sm:text-[0.8125rem]"
        >
          <span aria-hidden="true">▶</span> Play
          <span className="hidden sm:inline">: catch the last train</span>
        </button>
      )}

      {open && hud && (
        <div className="pointer-events-none absolute inset-0 z-20 p-2 sm:p-3" aria-live="polite">
          <div className="flex items-start justify-between gap-2">
            <div className={chip}>
              <span className="text-[#f3b25a]">LAST TRAIN</span> {hud.timeLeft.toFixed(1)}s{" "}
              <span aria-label={`${hud.hearts} lives left`}>
                {"♥".repeat(hud.hearts)}
                <span className="opacity-35">{"♥".repeat(3 - hud.hearts)}</span>
              </span>
            </div>
            <button type="button" onClick={close} aria-label="Close the game" className={`${chip} leading-none`}>
              ✕
            </button>
          </div>

          {status === "ready" && (
            <p className="absolute inset-x-0 top-[38%] text-center font-pixel text-xs text-white drop-shadow-[0_1px_0_#000] sm:text-sm">
              Space / tap to jump. Reach the station in 20s.
            </p>
          )}

          {over && (
            <div className="absolute inset-x-0 top-[26%] flex flex-col items-center gap-2 text-center">
              <p className="font-pixel text-sm text-white drop-shadow-[0_1px_0_#000] sm:text-lg">
                {status === "won"
                  ? `Made it! ${hud.time.toFixed(1)}s${isBest ? " · new best" : ""}`
                  : hud.reason === "hits"
                    ? "Too many stumbles. Missed it."
                    : "The last train left without you."}
              </p>
              {status === "won" && best !== null && !isBest && (
                <p className="font-pixel text-[0.6875rem] text-white/80">best {best.toFixed(1)}s</p>
              )}
              <button
                type="button"
                onClick={() => {
                  game.current?.reset();
                  canvas.current?.focus();
                }}
                className={`${chip} hover:border-[#f3b25a]`}
              >
                {status === "won" ? "Play again" : "Try again"}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
