"use client";

import Image from "next/image";
import { useRef, useState } from "react";

/**
 * The pixel-art avatar, with the real photo underneath. Drag across the avatar
 * to scratch it away; past about half, the rest clears by itself. Keyboard
 * users (and anyone who'd rather not scratch) can press Enter to swap.
 *
 * Nothing runs until the first touch: the avatar is a normal image, and the
 * canvas only copies it in when scratching starts.
 */
export default function ScratchAvatar({ photo, avatar, name }: { photo: string; avatar: string; name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const topImg = useRef<HTMLImageElement>(null);
  const ready = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const [state, setState] = useState<"photo" | "scratching" | "revealed">("photo");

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
    <div className="relative z-10 -mt-12 w-fit sm:-mt-16">
      <div
        ref={box}
        role="button"
        tabIndex={0}
        data-sheet="me" data-sheet-kind="image"
        aria-label={state === "revealed" ? "Show the pixel-art avatar again" : "Reveal the real photo"}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          if (state === "revealed") restore();
          else reveal();
        }}
        className="relative size-24 overflow-hidden rounded-2xl border-4 border-bg bg-surface sm:size-32"
      >
        <Image src={photo} alt={`Photo of ${name}`} fill sizes="(min-width: 40rem) 8rem, 6rem" className="object-cover" />
        <Image
          ref={topImg}
          src={avatar}
          alt={`Pixel-art avatar of ${name}`}
          fill
          preload
          sizes="(min-width: 40rem) 8rem, 6rem"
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

      <button
        type="button"
        onClick={state === "revealed" ? restore : reveal}
        className="absolute -bottom-3 left-1/2 inline-flex min-h-6 -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-line-strong bg-bg px-2.5 font-pixel text-[0.6875rem] text-muted transition-colors hover:text-ink"
      >
        {state === "revealed" ? "↺ avatar" : "scratch me"}
      </button>
    </div>
  );
}
