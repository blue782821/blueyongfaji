import { LEVELS, type ContentLevel } from "@/lib/content";

export function LevelBadge({ level, compact = false }: { level: ContentLevel; compact?: boolean }) {
  const item = LEVELS.find((entry) => entry.level === level);
  return (
    <span className={`level-badge ${level.toLowerCase()}${compact ? " compact" : ""}`}>
      <span className="level-mark">{item?.badge ?? level}</span>
      {compact ? null : <span>{item?.name ?? level}</span>}
    </span>
  );
}
