import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({ children, className = "i" }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

export function CategoryIcon({ slug }: { slug: string }) {
  switch (slug) {
    case "productivity":
      return (
        <Svg>
          <rect x="4" y="4" width="16" height="17" rx="2" />
          <path d="M9 3h6v3H9z" />
          <path d="m8 12 2 2 4-4" />
          <path d="M8 17h8" />
        </Svg>
      );
    case "coding":
      return (
        <Svg>
          <path d="m8 7-5 5 5 5" />
          <path d="m16 7 5 5-5 5" />
          <path d="m14 4-4 16" />
        </Svg>
      );
    case "creative":
      return (
        <Svg>
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="m13 7 4 4" />
          <path d="M18 3v3M16.5 4.5h3" />
        </Svg>
      );
    case "automation":
      return (
        <Svg>
          <circle cx="5" cy="12" r="2.2" />
          <circle cx="19" cy="6" r="2.2" />
          <circle cx="19" cy="18" r="2.2" />
          <path d="M7.2 12h4.3c2 0 2.5-6 5.3-6" />
          <path d="M11.5 12c2 0 2.5 6 5.3 6" />
        </Svg>
      );
    case "learning":
      return (
        <Svg>
          <path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z" />
          <path d="M12 6v14" />
        </Svg>
      );
    case "life":
      return (
        <Svg>
          <path d="m3 11 9-7 9 7" />
          <path d="M5.5 9.5V20h13V9.5" />
          <path d="M10 20v-5h4v5" />
        </Svg>
      );
    default:
      return (
        <Svg>
          <circle cx="12" cy="12" r="8" />
        </Svg>
      );
  }
}

export function ProblemIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7" />
      <path d="M12 17h.01" />
    </Svg>
  );
}

export function StepsIcon() {
  return (
    <Svg>
      <path d="M4 18h4v-4h4v-4h4V6h4" />
    </Svg>
  );
}

export function PromptIcon() {
  return (
    <Svg>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="m8 9 2.5 2L8 13" />
      <path d="M12.5 13.5H16" />
    </Svg>
  );
}

export function CopyIcon() {
  return (
    <Svg>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </Svg>
  );
}

export function ExtIcon() {
  return (
    <Svg>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </Svg>
  );
}

export function NoteIcon() {
  return (
    <Svg>
      <path d="M12 3 2.5 20h19z" />
      <path d="M12 10v4M12 17h.01" />
    </Svg>
  );
}
