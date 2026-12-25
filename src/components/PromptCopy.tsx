"use client";

import { useState } from "react";
import { CopyIcon, PromptIcon } from "./Icons";

export function PromptCopy({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="prompt-box" id="prompt">
      <div className="section-head">
        <h2>
          <PromptIcon />
          可以先試的提示詞
        </h2>
        <button className="btn copy" type="button" onClick={() => void copy()}>
          <CopyIcon />
          {copied ? "已複製" : "複製提示詞"}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}
