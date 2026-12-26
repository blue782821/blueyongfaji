"use client";

import { FormEvent, useState } from "react";

type Variant = "panel" | "card" | "band" | "home" | "inline" | "aside";

// 從帶標記的連結（?utm_source=threads&utm_content=p1）進來時，把標記接在訂閱來源後面，例如「case:xxx|threads-p1」。
// Cloudflare 的流量統計不記網址參數，所以要靠這裡才分得出訂閱是哪一則貼文帶來的。
function campaignTag(search: string): string {
  const params = new URLSearchParams(search);
  const parts = [params.get("utm_source"), params.get("utm_content")]
    .map((value) => (value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12))
    .filter(Boolean);
  return parts.length > 0 ? `|${parts.join("-")}` : "";
}

export function NewsletterForm({
  source,
  variant = "panel",
  heading = "每週精選 AI 用法",
  body = "留下電子郵件，每週收到新手也能照著做的 AI 用法。",
  buttonLabel,
  note,
  placeholder = "你的電子郵件",
}: {
  source: string;
  variant?: Variant;
  heading?: string;
  body?: string;
  buttonLabel?: string;
  note?: string;
  placeholder?: string;
}) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("idle");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          website,
          source: `${source}${campaignTag(window.location.search)}`,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setStatus("err");
        setMessage(data.error || "訂閱失敗，請稍後再試。");
        return;
      }
      setStatus("ok");
      setMessage("還差一步：請到信箱打開確認信，按下確認才算訂閱成功。沒看到的話，請找一下垃圾信匣。");
      setEmail("");
    } catch {
      setStatus("err");
      setMessage("訂閱失敗，請稍後再試。");
    }
  }

  const headingId = `newsletter-${source}`;
  const form = (
    <form onSubmit={onSubmit}>
      <label className="hp">
        網站
        <input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-row">
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          placeholder={placeholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="電子郵件"
        />
        <button className="btn" type="submit">
          {buttonLabel ?? "免費訂閱"}
        </button>
      </div>
    </form>
  );
  const privacyNote = (
    <p className="note">
      {note ?? "送出後請到信箱按確認。之後每週一封，隨時可以退訂。"} 詳見 <a href="/privacy">隱私說明</a>。
    </p>
  );
  const feedback = message ? <p className={status === "err" ? "err" : "ok"}>{message}</p> : null;

  if (variant === "band") {
    return (
      <section className="nl-band" aria-labelledby={headingId}>
        <div>
          <p className="kicker">電子報</p>
          <h2 id={headingId}>{heading}</h2>
          <p className="muted">{body}</p>
        </div>
        <div className="nl-band-form">
          {form}
          {privacyNote}
          {feedback}
        </div>
      </section>
    );
  }

  if (variant === "home") {
    return (
      <section className="nl-home" id="newsletter" aria-labelledby={headingId}>
        <div>
          <h2 id={headingId}>{heading}</h2>
          <p className="muted">{body}</p>
        </div>
        <div className="nl-home-form">
          {form}
          {privacyNote}
          {feedback}
        </div>
      </section>
    );
  }

  if (variant === "inline") {
    return (
      <section className="nl-inline" aria-labelledby={headingId}>
        <h2 id={headingId}>{heading}</h2>
        <p className="muted">{body}</p>
        {form}
        {privacyNote}
        {feedback}
      </section>
    );
  }

  if (variant === "aside") {
    return (
      <section className="nl-aside" aria-labelledby={headingId}>
        <h2 id={headingId}>{heading}</h2>
        <p className="muted">{body}</p>
        {form}
        {privacyNote}
        {feedback}
      </section>
    );
  }

  return (
    <section className={variant === "card" ? "nl-card" : "panel"} aria-labelledby={headingId}>
      <p className="kicker">電子報</p>
      <h2 id={headingId}>{heading}</h2>
      <p className="muted">{body}</p>
      {form}
      {privacyNote}
      {feedback}
    </section>
  );
}
