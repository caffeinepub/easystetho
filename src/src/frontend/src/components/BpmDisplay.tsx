interface BpmDisplayProps {
  bpm: number;
  isActive: boolean;
  compact?: boolean;
}

export function BpmDisplay({
  bpm,
  isActive,
  compact = false,
}: BpmDisplayProps) {
  const hasReading = isActive && bpm > 0;

  if (compact) {
    return (
      <span
        className="text-xs font-mono tabular-nums"
        style={{ color: "#22E37A" }}
        data-ocid="bpm.panel"
      >
        {bpm} BPM
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1" data-ocid="bpm.panel">
      <span
        className="text-[10px] font-mono tracking-widest uppercase"
        style={{ color: "#A7B0B2" }}
      >
        BPM
      </span>
      <div className="flex items-baseline gap-1.5">
        <span
          className="font-mono font-bold tabular-nums leading-none"
          style={{
            fontSize: "clamp(2.8rem, 8vw, 3.5rem)",
            color: hasReading ? "#22E37A" : "#1E2B2B",
            textShadow: hasReading
              ? "0 0 20px rgba(34,227,122,0.7), 0 0 50px rgba(34,227,122,0.3)"
              : "none",
            transition: "color 0.4s, text-shadow 0.4s",
          }}
        >
          {hasReading ? bpm.toString().padStart(3, "\u2007") : "---"}
        </span>
        <span
          className="text-xs font-mono pb-1"
          style={{ color: hasReading ? "#A7B0B2" : "#1E2B2B" }}
        >
          bpm
        </span>
      </div>
      {/* Tiny EKG line */}
      <svg
        viewBox="0 0 60 16"
        className="w-12 h-3"
        fill="none"
        aria-label="EKG indicator"
        role="img"
      >
        <title>EKG indicator</title>
        <polyline
          points="0,8 10,8 14,3 18,13 22,8 30,8 34,1 38,15 42,8 60,8"
          stroke={hasReading ? "#22E37A" : "#1E2B2B"}
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
