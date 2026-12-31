"use client";

import { useState } from "react";
import { CopyIcon, PromptIcon } from "./Icons";

type Props = {
  text: string;
  /** 區塊的錨點，同一頁有兩個複製區塊時要不一樣 */
  id?: string;
  heading?: string;
  buttonLabel?: string;
  className?: string;
};

export function PromptCopy({
  text,
  id = "prompt",
  heading = "可以先試的提示詞",
  buttonLabel = "複製提示詞",
  className,
}: Props) {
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
    <div className={["prompt-box", className].filter(Boolean).join(" ")} id={id}>
      <div className="section-head">
        <h2>
          <PromptIcon />
          {heading}
        </h2>
        <button className="btn copy" type="button" onClick={() => void copy()}>
          <CopyIcon />
          {copied ? "已複製" : buttonLabel}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}
