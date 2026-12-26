"use client";

import { useEffect, useRef } from "react";
import { attachFocusCursor } from "@/lib/focus-cursor";

export function FocusCursor() {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = frame.current?.closest<HTMLElement>(".hc");
    return root && frame.current ? attachFocusCursor(root, frame.current) : undefined;
  }, []);
  return <div className="hc-cursor" ref={frame} aria-hidden="true" />;
}
