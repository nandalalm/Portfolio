"use client";

import Image from "next/image";
import { Close, RotateCcw } from "./icons";
import { useRef, useState } from "react";

/**
 * The pixel-art avatar, with the real photo underneath. Drag across the avatar
 * to scratch it away; past about half, the rest clears by itself. Keyboard
 * users (and anyone who'd rather not scratch) can press Enter to swap.
 *
 * Once the photo is showing, a click (or Enter) opens it larger in an overlay,
 * growing out of the avatar; Escape, the ✕ or a click outside closes it. Before
 * that, clicks and drags are for scratching, so the two never get in each other's way.
 *
 * Nothing runs until the first touch: the avatar is a normal image, and the
 * canvas only copies it in when scratching starts. The larger photo starts
 * loading then too, with the small one behind it, so it never opens empty.
 */
export default function ScratchAvatar({ photo, avatar, name }: { photo: string; avatar: string; name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const topImg = useRef<HTMLImageElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const [state, setState] = useState<"photo" | "scratching" | "revealed">("photo");
  const [open, setOpen] = useState(false);

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** How to move and scale the big photo so it sits exactly over the avatar */
  const fromAvatar = () => {
    const a = box.current!.getBoundingClientRect();
    const b = big.current!.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width})`;
  };

  /** Stops any open or close animation still running */
  const settle = () => {
    for (const a of [...(dialog.current?.getAnimations() ?? []), ...(big.current?.getAnimations() ?? [])]) a.cancel();
  };

  /** Opens the overlay and grows the photo out of the avatar (a plain fade with reduced motion) */
  const enlarge = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    settle();
    setOpen(true);
    d.showModal();
    d.querySelector<HTMLButtonElement>("button")?.focus(); // the ✕, so Enter or Escape closes it straight away
    window.__lenis?.stop(); // the page stays put underneath
    if (still()) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    else
      big.current!.animate([{ transform: fromAvatar(), borderRadius: "2.5rem" }, { transform: "none" }], {
        duration: 380,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
  };

  /**
   * Shrinks the photo back into the avatar, then closes. The close never waits on
   * the animation alone: a timer closes it regardless, in case animations are paused.
   */
  const shrink = () => {
    const d = dialog.current;
    if (!d?.open || d.dataset.closing) return;
    d.dataset.closing = "";
    settle();
    const duration = still() ? 120 : 260;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      delete d.dataset.closing;
      d.close();
      settle();
    };
    const a = still()
      ? d.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: "forwards" })
      : big.current!.animate([{ transform: "none" }, { transform: fromAvatar(), opacity: 0.6 }], {
          duration,
          easing: "cubic-bezier(0.4, 0, 1, 1)",
          fill: "forwards",
        });
    a.finished.then(done, done);
    setTimeout(done, duration + 60);
  };

  /** Copies the avatar onto the canvas (object-cover), so it can be erased */
  const prepare = () => {
    const c = canvas.current;
    const img = topImg.current;
    if (!c || !img || ready.current) return !!ready.current;
    const w = c.clientWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr);
    c.height = Math.round(w * dpr);
    const ctx = c.getContext("2d");
    if (!ctx || !img.complete || !img.naturalWidth) return false;
    const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    ready.current = true;
    return true;
  };

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    const k = canvas.current!.width / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };

  /** Share of the canvas already scratched clear (sampled sparsely) */
  const cleared = () => {
    const c = canvas.current!;
    const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 23) {
      total++;
      if (data[i] < 40) clear++;
    }
    return clear / total;
  };

  const scratch = (e: React.PointerEvent) => {
    if (state === "revealed" || !last.current) return;
    const ctx = canvas.current!.getContext("2d")!;
    const p = point(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = canvas.current!.width * 0.24;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x + 0.01, p.y);
    ctx.stroke();
    last.current = p;
    if (++moves.current % 8 === 0 && cleared() > 0.5) reveal();
  };

  const reveal = () => {
    last.current = null;
    setState("revealed");
  };

  const restore = () => {
    ready.current = false;
    last.current = null;
    moves.current = 0;
    canvas.current?.getContext("2d")?.clearRect(0, 0, canvas.current.width, canvas.current.height);
    setState("photo");
  };

  const down = (e: React.PointerEvent) => {
    if (state === "revealed") return;
    if (!prepare()) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety: scratching still works without it */
    }
    setState("scratching");
    last.current = point(e);
    scratch(e);
  };

  const showTop = state === "photo";

  return (
    <div className="group/avatar relative w-fit">
      <div
        ref={box}
        role="button"
        tabIndex={0}
        data-sheet="me" data-sheet-kind="image"
        aria-label={state === "revealed" ? "Enlarge the photo" : "Reveal the real photo"}
        aria-haspopup={state === "revealed" ? "dialog" : undefined}
        title={state === "revealed" ? "Click to enlarge" : undefined}
        onClick={() => state === "revealed" && enlarge()}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          if (state === "revealed") enlarge();
          else reveal();
        }}
        className={`relative size-20 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm sm:size-24 ${
          state === "revealed" ? "cursor-zoom-in" : ""
        }`}
      >
        <Image src={photo} alt={`Photo of ${name}`} fill sizes="(min-width: 40rem) 6rem, 5rem" className="object-cover" />
        <Image
          ref={topImg}
          src={avatar}
          alt={`Pixel-art avatar of ${name}`}
          fill
          preload
          sizes="(min-width: 40rem) 6rem, 5rem"
          className={`object-cover ${showTop ? "" : "invisible"}`}
        />
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={down}
          onPointerMove={scratch}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
          className={`absolute inset-0 size-full cursor-crosshair touch-none transition-opacity duration-500 ${
            state === "revealed" ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {state === "revealed" ? (
        // back to the avatar: a small round icon in the top-right corner, shown on hover
        // (always shown on touch screens, which have no hover, and when focused by keyboard)
        <button
          type="button"
          onClick={restore}
          aria-label="Show the pixel-art avatar again"
          title="Back to the avatar"
          className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full border border-white/15 bg-black/60 text-white/90 opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/75 hover:text-white focus-visible:opacity-100 group-hover/avatar:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <RotateCcw className="size-3.5" />
        </button>
      ) : (
        // a small dark pill inside the picture, near the bottom edge (readable on the avatar and the photo)
        <button
          type="button"
          onClick={reveal}
          className="absolute bottom-1.5 left-1/2 inline-flex min-h-6 -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-white/15 bg-black/60 px-2 font-pixel text-[0.625rem] text-white/90 backdrop-blur-sm transition-colors hover:bg-black/75 hover:text-white"
        >
          scratch me
        </button>
      )}

      {/* the photo, larger: a native dialog (Escape closes it, focus stays inside while open) */}
      <dialog
        ref={dialog}
        aria-label={`Photo of ${name}`}
        onCancel={(e) => {
          e.preventDefault(); // Escape: shrink back first, then close
          shrink();
        }}
        onClose={() => {
          setOpen(false);
          window.__lenis?.start();
        }}
        onClick={(e) => e.target === e.currentTarget && shrink()} // a click on the dimmed page around it
        className="m-auto max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div
          ref={big}
          className="relative size-[min(30rem,85vw,75svh)] overflow-hidden rounded-3xl border border-white/10 bg-neutral-700 shadow-2xl"
        >
          {(open || state !== "photo") && (
            <>
              {/* the avatar's own small copy, already loaded: shows until the large one is in */}
              <Image
                src={photo}
                alt=""
                fill
                sizes="(min-width: 40rem) 6rem, 5rem"
                loading="eager"
                decoding="sync"
                className="object-cover"
              />
              <Image
                src={photo}
                alt={`Photo of ${name}`}
                fill
                sizes="min(30rem, 85vw)"
                loading="eager"
                decoding="sync"
                className="object-cover"
              />
            </>
          )}
          <button
            type="button"
            onClick={shrink}
            aria-label="Close"
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-white/15 bg-black/55 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/75 hover:text-white"
          >
            <Close className="size-4" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
