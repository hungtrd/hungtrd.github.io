"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "waku";
import { roomCentre } from "../scene/fit";
import { BLOCKS, PixelLoader } from "./pixel-loader";

// three.js only loads in the browser, after the page has painted.
const Diorama = lazy(() => import("../scene/diorama"));

export type Band = "page" | "post" | null;

/**
 * Inner pages show the scene as a band at the top, on the right; a blog
 * post gets a shorter one so the text starts sooner.
 */
export function bandFor(path: string): Band {
  if (/^\/(en|vi)\/blog\/[^/]+\/?$/.test(path)) return "post";
  if (/^\/(en|vi)\/(about|works|blog|uses)(\/|$)/.test(path)) return "page";
  return null;
}

export function SceneSlot() {
  const { path } = useRouter();
  const isRoot = path === "/";
  const band = bandFor(path);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!isRoot) setMounted(true);
  }, [isRoot]);
  // The loader sits on the room's centre, worked out as the camera will
  // frame it (fit.ts), so the room appears around it.
  const stage = useRef<HTMLDivElement>(null);
  const [centre, setCentre] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const place = () => setCentre(roomCentre(el.clientWidth, el.clientHeight, band));
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [band]);
  // The room is hidden under the loader until the loader's bar is full:
  // at least one fill (1.2s), and if the room is still building then, the
  // next time the bar fills. It shows the moment the last square lights.
  const fill = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (!ready || shown) return;
    let id = 0;
    // Waits for the next moment the bar is full; checks again when the
    // timer fires, in case the page was too busy to fire it on time.
    const check = () => {
      const anim = fill.current?.getAnimations()[0];
      const t = anim?.currentTime;
      const cycle = Number(anim?.effect?.getComputedTiming().duration);
      if (typeof t !== "number" || !(cycle > 0)) return setShown(true);
      const full = (cycle * (BLOCKS - 1)) / BLOCKS; // when the last square lights
      const phase = t % cycle;
      if (phase >= full) return setShown(true);
      id = window.setTimeout(check, full - phase);
    };
    check();
    return () => clearTimeout(id);
  }, [ready, shown]);

  return (
    <div
      ref={stage}
      className={band ? `stage stage-inner stage-${band}` : "stage"}
      data-loading={shown ? undefined : ""}
    >
      {mounted && (
        <Suspense fallback={null}>
          <Diorama band={band} onReady={onReady} />
        </Suspense>
      )}
      {!shown && (
        <div
          className="scene-loader"
          aria-hidden
          style={centre ? { left: centre.x, top: centre.y } : { visibility: "hidden" }}
        >
          <PixelLoader fillRef={fill} />
        </div>
      )}
    </div>
  );
}
