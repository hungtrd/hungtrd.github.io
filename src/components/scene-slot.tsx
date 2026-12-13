"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { useRouter } from "waku";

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
  const band = bandFor(path);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const loader = (
    <div className="scene-loader" aria-hidden>
      <span className="spinner" />
    </div>
  );
  return (
    <div className={band ? `stage stage-inner stage-${band}` : "stage"}>
      {mounted ? (
        <Suspense fallback={loader}>
          <Diorama band={band} />
        </Suspense>
      ) : (
        loader
      )}
    </div>
  );
}
