import type { ReactNode } from "react";
import type { NEWS_ARTS } from "@/lib/site";

export type NewsArtName = (typeof NEWS_ARTS)[number];

const paper = (
  <>
    <rect x="-19" y="-24" width="38" height="48" rx="4" fill="#fff" />
    <path d="M-9-10H9M-9 1H9M-9 12H2" stroke="#9aa3b8" strokeWidth="5" />
  </>
);

// 每張畫布 240 × 200，粗線 7，顏色只用站上那幾個。會動的部分掛 na-* class，動作寫在 news-art.css。
const ART: Record<NewsArtName, ReactNode> = {
  喇叭: (
    <>
      <rect x="70" y="16" width="100" height="168" rx="18" fill="#1f4dff" />
      <circle cx="120" cy="55" r="19" fill="#ff3b2f" />
      <circle cx="120" cy="126" r="38" fill="#fff" />
      <circle cx="120" cy="126" r="20" fill="#0f1220" />
      <circle cx="113" cy="119" r="6" fill="#fff" stroke="none" />
      <g fill="none" strokeWidth="10">
        <path className="na-pulse" d="M48 84q-20 34 0 70M192 84q20 34 0 70" />
        <path className="na-pulse na-late" d="M24 66q-32 52 0 106M216 66q32 52 0 106" />
      </g>
    </>
  ),
  麥克風: (
    <>
      <path d="M120 148v36M84 184h72" fill="none" strokeWidth="12" />
      <path d="M70 84v14a50 50 0 0 0 100 0V84" fill="none" strokeWidth="10" />
      <rect x="86" y="14" width="68" height="116" rx="34" fill="#ff3b2f" />
      <path d="M86 78h68v18a34 34 0 0 1-68 0z" fill="#fff" />
      <path d="M100 48h14M126 48h14" strokeWidth="6" />
      <g fill="none" strokeWidth="10">
        <path className="na-pulse" d="M44 60q-14 24 0 48M196 60q14 24 0 48" />
        <path className="na-pulse na-late" d="M20 44q-24 40 0 80M220 44q24 40 0 80" />
      </g>
    </>
  ),
  相框: (
    <g className="na-shake">
      <path d="m84 44 36-34 36 34" fill="none" />
      <rect x="28" y="42" width="184" height="142" rx="10" fill="#ffcf1a" />
      <rect x="48" y="62" width="144" height="102" fill="#7fd0ff" />
      <circle cx="160" cy="88" r="13" fill="#ff3b2f" />
      <path d="m48 164 42-58 30 36 20-22 52 44z" fill="#5fe08d" />
    </g>
  ),
  場記板: (
    <>
      <rect x="30" y="78" width="180" height="106" rx="10" fill="#fff" />
      <path d="M54 132h80M54 156h52" fill="none" />
      <path d="m158 122 30 18-30 18z" fill="#ff3b2f" />
      <path d="M30 78h180v26H30z" fill="#0f1220" />
      <g className="na-clap">
        <path d="m28 66 176-40 7 28L34 94z" fill="#fff" />
        <path d="m62 58 22 24M106 48l22 24M150 38l22 24" strokeWidth="15" />
      </g>
    </>
  ),
  文件: (
    <>
      <path d="M52 40h92l34 34v110H52z" fill="#7fd0ff" transform="translate(14 -14)" />
      <path d="M46 34h92l34 34v116H46z" fill="#fff" />
      <path d="M138 34v34h34" fill="none" />
      <path d="M70 92h76M70 118h76M70 144h40" fill="none" stroke="#1f4dff" />
      <g className="na-hop">
        <path d="m134 158 10-34 58-58 24 24-58 58z" fill="#ffcf1a" />
        <path d="m184 84 24 24" fill="none" />
      </g>
    </>
  ),
  對話框: (
    <>
      <path d="M88 18h118q18 0 18 18v52q0 18-18 18v26l-28-26H88q-18 0-18-18V36q0-18 18-18z" fill="#5fe08d" />
      <path d="M34 66h118q18 0 18 18v54q0 18-18 18H72l-30 30v-30h-8q-18 0-18-18V84q0-18 18-18z" fill="#fff" />
      <g fill="#0f1220" stroke="none">
        <circle className="na-pulse" cx="60" cy="112" r="10" />
        <circle className="na-pulse na-late" cx="93" cy="112" r="10" />
        <circle className="na-pulse na-later" cx="126" cy="112" r="10" />
      </g>
    </>
  ),
  放大鏡: (
    <>
      <rect x="22" y="26" width="136" height="150" rx="10" fill="#fff" />
      <path d="M46 58h88M46 86h60M46 114h44M46 142h66" fill="none" stroke="#9aa3b8" />
      <g className="na-scan">
        <path d="m172 140 42 42" fill="none" strokeWidth="28" />
        <path d="m178 146 34 34" fill="none" stroke="#ff3b2f" strokeWidth="12" />
        <circle cx="140" cy="106" r="46" fill="#7fd0ff" strokeWidth="11" />
        <path d="M112 100q4-20 24-22" fill="none" stroke="#fff" strokeWidth="9" />
      </g>
    </>
  ),
  機器人: (
    <>
      <path d="M120 48V26" fill="none" />
      <circle className="na-pulse" cx="120" cy="18" r="11" fill="#ff3b2f" />
      <path d="M40 104H22v36h18M200 104h18v36h-18" fill="#c3cae0" />
      <rect x="40" y="48" width="160" height="134" rx="28" fill="#1f4dff" />
      <rect x="62" y="74" width="116" height="60" rx="22" fill="#fff" />
      <g className="na-blink" fill="#0f1220" stroke="none">
        <circle cx="94" cy="104" r="13" />
        <circle cx="146" cy="104" r="13" />
      </g>
      <path d="M96 156h48" fill="none" stroke="#fff" strokeWidth="9" />
    </>
  ),
  火箭: (
    <>
      <path d="M24 60h30M12 96h30M30 132h22" fill="none" stroke="#9aa3b8" strokeWidth="8" />
      <g className="na-hop" transform="rotate(38 130 100)">
        <path className="na-pulse" d="M112 156q-6 24 18 40 24-16 18-40z" fill="#ffcf1a" />
        <path d="M98 92 72 126v34l30-18zM162 92l26 34v34l-30-18z" fill="#1f4dff" />
        <path d="M130 4q40 40 36 96-2 32-12 56h-48q-10-24-12-56Q90 44 130 4z" fill="#fff" />
        <path d="M130 4q22 22 31 50H99q9-28 31-50z" fill="#ff3b2f" />
        <circle cx="130" cy="88" r="16" fill="#7fd0ff" />
      </g>
    </>
  ),
  寶箱: (
    <>
      <path d="m176 118 18-62" strokeWidth="22" />
      <path d="m176 118 18-62" stroke="#ffcf1a" strokeWidth="9" />
      <g className="na-hop">
        <path d="M112 108 58 48l20-32h68l20 32z" fill="#a48bff" />
        <path d="M58 48h108M78 16l14 32 20 60 20-60 14-32" fill="none" strokeWidth="5" />
      </g>
      <rect x="34" y="106" width="172" height="78" rx="11" fill="#ff3b2f" />
      <path d="M34 134h172" fill="none" />
      <rect x="104" y="122" width="32" height="26" rx="5" fill="#ffcf1a" />
    </>
  ),
  禮物: (
    <>
      <rect x="44" y="92" width="152" height="92" rx="8" fill="#1f4dff" />
      <path d="M104 92h32v92h-32z" fill="#ffcf1a" />
      <g className="na-hop">
        <path d="M120 60Q92 8 68 26t52 34zM120 60q28-52 52-34t-52 34z" fill="#ffcf1a" />
        <rect x="30" y="58" width="180" height="38" rx="8" fill="#ff3b2f" />
        <path d="M104 58h32v38h-32z" fill="#ffcf1a" />
      </g>
    </>
  ),
  錢幣: (
    <>
      <g fill="#ffcf1a">
        <rect x="20" y="152" width="112" height="32" rx="12" />
        <rect x="28" y="122" width="112" height="32" rx="12" />
        <rect x="20" y="92" width="112" height="32" rx="12" />
      </g>
      <path d="M48 108h34M56 138h34M48 168h34" fill="none" strokeWidth="5" />
      <g className="na-hop">
        <circle cx="166" cy="78" r="58" fill="#ffcf1a" />
        <circle cx="166" cy="78" r="40" fill="#fff" strokeWidth="5" />
        <path d="M184 62q-6-10-18-10-17 0-17 13 0 11 17 13t17 14q0 13-17 13-13 0-19-11M166 42v72" fill="none" />
      </g>
    </>
  ),
  手機: (
    <>
      <g className="na-shake">
        <rect x="70" y="10" width="100" height="176" rx="18" fill="#0f1220" />
        <rect x="80" y="26" width="80" height="132" rx="6" fill="#7fd0ff" />
        <rect x="92" y="42" width="56" height="30" rx="8" fill="#fff" strokeWidth="5" />
        <rect x="92" y="84" width="56" height="30" rx="8" fill="#5fe08d" strokeWidth="5" />
        <path d="M110 172h20" stroke="#fff" strokeWidth="6" />
      </g>
      <g fill="none" stroke="#ff3b2f" strokeWidth="9">
        <path className="na-pulse" d="M46 64q-10 34 0 68M194 64q10 34 0 68" />
        <path className="na-pulse na-late" d="M22 50q-16 48 0 96M218 50q16 48 0 96" />
      </g>
    </>
  ),
  電腦: (
    <>
      <rect x="40" y="22" width="160" height="112" rx="12" fill="#0f1220" />
      <rect x="54" y="36" width="132" height="84" rx="4" fill="#5fe08d" />
      <path d="M22 142h196l14 34q2 8-7 8H15q-9 0-7-8z" fill="#fff" />
      <path d="M98 166h44" fill="none" />
      <path className="na-scan" d="m104 54 6 54 14-14 16 22 13-9-16-22 19-6z" fill="#fff" />
    </>
  ),
  月曆: (
    <>
      <rect x="34" y="34" width="172" height="150" rx="14" fill="#fff" />
      <path d="M34 48q0-14 14-14h144q14 0 14 14v28H34z" fill="#ff3b2f" />
      <path d="M78 18v32M162 18v32" fill="none" strokeWidth="13" />
      <g fill="#c3cae0" stroke="none">
        <rect x="56" y="94" width="24" height="20" rx="4" />
        <rect x="96" y="94" width="24" height="20" rx="4" />
        <rect x="56" y="132" width="24" height="20" rx="4" />
        <rect x="96" y="132" width="24" height="20" rx="4" />
      </g>
      <circle className="na-hop" cx="162" cy="126" r="30" fill="#ffcf1a" />
      <path className="na-hop" d="m148 126 11 11 18-22" fill="none" />
    </>
  ),
  鎖頭: (
    <>
      <g className="na-shake">
        <path d="M82 96V64a38 38 0 0 1 76 0v32" fill="none" strokeWidth="28" />
        <path d="M82 96V64a38 38 0 0 1 76 0v32" fill="none" stroke="#c3cae0" strokeWidth="13" />
        <rect x="52" y="86" width="136" height="98" rx="20" fill="#ffcf1a" />
        <circle cx="96" cy="126" r="11" fill="#0f1220" />
        <circle cx="144" cy="126" r="11" fill="#0f1220" />
        <path d="M104 158q16-13 32 0" fill="none" />
      </g>
      <path d="M22 70 6 58M20 104H0M30 38 20 20M218 70l16-12M220 104h20M210 38l10-18" fill="none" stroke="#ff3b2f" strokeWidth="9" />
    </>
  ),
  警示燈: (
    <>
      <path d="M68 148V96a52 52 0 0 1 104 0v52z" fill="#ff3b2f" />
      <path d="M90 96q2-26 26-30" fill="none" stroke="#fff" strokeWidth="9" />
      <path d="M120 148v-34" fill="none" />
      <circle cx="120" cy="106" r="12" fill="#ffcf1a" />
      <rect x="44" y="146" width="152" height="38" rx="9" fill="#c3cae0" />
      <path className="na-pulse" d="M44 100H14M54 56 30 38M120 26V2M186 56l24-18M196 100h30" fill="none" stroke="#ffcf1a" strokeWidth="20" />
      <path className="na-pulse" d="M44 100H14M54 56 30 38M120 26V2M186 56l24-18M196 100h30" fill="none" strokeWidth="7" />
    </>
  ),
  垃圾桶: (
    <>
      <rect x="16" y="66" width="122" height="84" rx="10" fill="#7fd0ff" />
      <path d="M4 156h146l8 18H-4z" fill="#fff" />
      <circle cx="77" cy="108" r="24" fill="#fff" />
      <path d="m66 97 22 22m0-22-22 22" stroke="#ff3b2f" strokeWidth="9" />
      <g transform="translate(184 62)">
        <g className="na-fall">{paper}</g>
      </g>
      <g transform="translate(190 62)">
        <g className="na-fall na-half">{paper}</g>
      </g>
      <path d="M148 104h78l-9 76q-1 9-10 9h-40q-9 0-10-9z" fill="#c3cae0" />
      <path d="M172 122l4 48M202 122l-4 48" fill="none" />
      <path d="M142 104h90" strokeWidth="13" />
    </>
  ),
};

export function NewsArt({ name }: { name: NewsArtName }) {
  return (
    <svg className="news-art" viewBox="0 0 240 200" aria-hidden="true">
      <g stroke="#0f1220" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        {ART[name]}
      </g>
    </svg>
  );
}

/** 小攝影機踩著膠帶捲，膠帶的顏色由外面的 tape-* class 決定。 */
export function TapeRoll({ className }: { className: string }) {
  return (
    <div className={`tape-roll ${className}`} aria-hidden="true">
      <svg viewBox="0 0 206 270">
        <image href="/home/camera.svg#svgView(viewBox(0,0,200,220))" x="26" y="0" width="140" height="154" />
        <g stroke="#0f1220" strokeWidth="7">
          <circle cx="98" cy="206" r="58" fill="var(--tape)" />
          <circle cx="98" cy="206" r="40" fill="none" strokeWidth="4" opacity=".5" />
          <circle cx="98" cy="206" r="26" fill="#fff" />
        </g>
      </svg>
    </div>
  );
}
