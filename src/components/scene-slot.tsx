"use client";

import { lazy, Suspense, useEffect, useState } from "react";

// three.js only loads in the browser, after the page has painted.
const Diorama = lazy(() => import("../scene/diorama"));

export function SceneSlot() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const loader = (
    <div className="scene-loader" aria-hidden>
      <span className="spinner" />
    </div>
  );
  return (
    <div className="stage">
      {mounted ? (
        <Suspense fallback={loader}>
          <Diorama />
        </Suspense>
      ) : (
        loader
      )}
    </div>
  );
}
