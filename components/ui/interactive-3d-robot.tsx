"use client";

import { lazy, Suspense } from "react";

const Spline = lazy(() => import("@splinetool/react-spline"));

export function InteractiveRobotSpline() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
        </div>
      }
    >
      <Spline scene="https://prod.spline.design/PyzDhpQ9E5f1E3MT/scene.splinecode" />
    </Suspense>
  );
}
