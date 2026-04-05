import type { RecordingSession } from "../hooks/useAudioCapture";

interface TransportDeckProps {
  session: RecordingSession;
  isPlaying: boolean;
  isPaused: boolean;
  isReversed: boolean;
  playbackSpeed: number;
  playbackPosition: number;
  onRestart: () => void;
  onStepBack: () => void;
  onBackwardPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onForwardPlay: () => void;
  onStop: () => void;
  darkMode: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ── Icons ────────────────────────────────────────────────────────────────────────────

function RestartIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="currentColor"
      aria-label="Restart"
      role="img"
    >
      <title>Restart</title>
      {/* vertical bar */}
      <rect x="3" y="3" width="2" height="14" rx="0.75" />
      {/* left-facing triangle */}
      <polygon points="17,3 7,10 17,17" />
    </svg>
  );
}

// ↺ style: counterclockwise arc (~300°) with filled arrowhead, centered in 20×20 viewBox
function StepBackIcon() {
  // Arc: center (10,10), radius 6
  // Start at ~30° (right-ish, slightly below horizontal) going counterclockwise
  // End at ~60° (upper-right), leaving a gap so the arrowhead has room
  // Arc from angle 60° to 330° counterclockwise (sweep ~270°)
  // In SVG angles: 0° = right, positive = clockwise
  // Start point: 60° => (10 + 6*cos60, 10 - 6*sin60) = (13, 4.8)
  // End point: 330° => (10 + 6*cos330, 10 - 6*sin330) = (15.2, 13)
  // large-arc-flag=1, sweep-flag=0 (counterclockwise)
  const r = 6;
  const cx = 10;
  const cy = 10;
  // Start: 55° from positive x-axis
  const startAngle = 55 * (Math.PI / 180);
  const endAngle = 330 * (Math.PI / 180);
  const sx = cx + r * Math.cos(startAngle);
  const sy = cy - r * Math.sin(startAngle);
  const ex = cx + r * Math.cos(endAngle);
  const ey = cy - r * Math.sin(endAngle);
  // Arrowhead at start point, tangent direction is CCW = perpendicular to radius, pointing "backward"
  // Tangent at startAngle (CCW) points in direction (sin(startAngle), cos(startAngle))
  const tx = Math.sin(startAngle);
  const ty = Math.cos(startAngle);
  const arrowLen = 2.8;
  const arrowWidth = 1.6;
  // Arrow tip is at the start point
  const tip = { x: sx, y: sy };
  // Arrow base center, going "backward" along tangent
  const base = { x: sx - tx * arrowLen, y: sy - ty * arrowLen };
  // Perpendicular to tangent
  const px = -ty;
  const py = tx;
  const p1 = { x: base.x + px * arrowWidth, y: base.y + py * arrowWidth };
  const p2 = { x: base.x - px * arrowWidth, y: base.y - py * arrowWidth };

  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Step back 1 second"
      role="img"
    >
      <title>Step back 1s</title>
      {/* CCW arc from endAngle to startAngle */}
      <path
        d={`M ${ex.toFixed(2)} ${ey.toFixed(2)} A ${r} ${r} 0 1 0 ${sx.toFixed(2)} ${sy.toFixed(2)}`}
        fill="none"
      />
      {/* Filled arrowhead at start point */}
      <polygon
        points={`${tip.x.toFixed(2)},${tip.y.toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`}
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function BackwardPlayIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="currentColor"
      aria-label="Backward play"
      role="img"
    >
      <title>Play backwards</title>
      <polygon points="16,3 4,10 16,17" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="currentColor"
      aria-label="Pause"
      role="img"
    >
      <title>Pause</title>
      <rect x="4" y="3" width="4.5" height="14" rx="1" />
      <rect x="11.5" y="3" width="4.5" height="14" rx="1" />
    </svg>
  );
}

function ForwardPlayIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="currentColor"
      aria-label="Forward play"
      role="img"
    >
      <title>Play forward</title>
      <polygon points="4,3 16,10 4,17" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="currentColor"
      aria-label="Stop"
      role="img"
    >
      <title>Stop</title>
      <rect x="3" y="3" width="14" height="14" rx="2" />
    </svg>
  );
}

// ── Component ────────────────────────────────────────────────────────────────────────────

export function TransportDeck({
  session,
  isPlaying,
  isPaused,
  isReversed,
  playbackSpeed,
  playbackPosition,
  onRestart,
  onStepBack,
  onBackwardPlay,
  onPause,
  onResume,
  onForwardPlay,
  onStop,
  darkMode,
}: TransportDeckProps) {
  const duration = session.duration > 0 ? session.duration : 1;
  const progress = Math.min(1, playbackPosition / duration);
  const progressPct = `${(progress * 100).toFixed(1)}%`;

  const panelBg = darkMode ? "#0D1617" : "#DFF0F0";
  const panelBorder = darkMode ? "1px solid #1E3333" : "1px solid #B8CECE";
  const labelColor = darkMode ? "#A7B0B2" : "#4A6060";
  const activeColor = "#22E37A";
  const btnBorder = darkMode ? "1px solid #1E3333" : "1px solid #B8CECE";
  const btnBg = darkMode ? "rgba(30,51,51,0.4)" : "rgba(190,215,215,0.4)";
  const btnHoverBg = darkMode
    ? "rgba(34,227,122,0.1)"
    : "rgba(34,227,122,0.12)";

  // Backward play is "active" when currently playing in reverse and not paused
  const backwardActive = isPlaying && isReversed && !isPaused;
  // Forward play is "active" when currently playing forward and not paused
  const forwardActive = isPlaying && !isReversed && !isPaused;
  // Pause button is "active" (lit) only when paused
  const pauseActive = isPaused;

  const btnBase = (active = false): React.CSSProperties => ({
    background: active ? "rgba(34,227,122,0.18)" : btnBg,
    border: active ? "1px solid rgba(34,227,122,0.5)" : btnBorder,
    color: active ? activeColor : labelColor,
  });

  function makeHoverHandlers(active: boolean) {
    return {
      onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!active) e.currentTarget.style.background = btnHoverBg;
      },
      onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!active) e.currentTarget.style.background = btnBg;
      },
    };
  }

  // Shared size for all 6 buttons — slightly smaller to fit 6 in a row
  const BTN =
    "w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 shrink-0";

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: panelBg, border: panelBorder }}
      data-ocid="transport.panel"
    >
      {/* Session title + time */}
      <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
        <span
          className="text-[10px] font-mono tracking-wider uppercase truncate"
          style={{ color: activeColor, maxWidth: "55%" }}
        >
          {session.name}
        </span>
        <div className="flex items-center gap-2">
          {/* Speed badge */}
          <span
            className="text-[9px] font-mono px-1.5 py-0.5 rounded"
            style={{
              background: darkMode
                ? "rgba(34,227,122,0.08)"
                : "rgba(34,227,122,0.12)",
              border: "1px solid rgba(34,227,122,0.25)",
              color: activeColor,
            }}
          >
            {playbackSpeed === 1 ? "1\u00d7" : `${playbackSpeed}\u00d7`}
          </span>
          <span className="text-[10px] font-mono" style={{ color: labelColor }}>
            {formatTime(playbackPosition)}
            <span style={{ opacity: 0.5 }}> / </span>
            {formatTime(session.duration)}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="mx-3 mb-3 rounded-full overflow-hidden"
        style={{ height: 3, background: darkMode ? "#1E3333" : "#B8CECE" }}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: progressPct, background: activeColor }}
        />
      </div>

      {/* Transport buttons row */}
      <div className="flex items-center justify-center px-3 pb-3 gap-1.5">
        {/* 1. Restart */}
        <button
          type="button"
          onClick={onRestart}
          aria-label="Restart"
          data-ocid="transport.button"
          className={BTN}
          style={btnBase()}
          {...makeHoverHandlers(false)}
        >
          <RestartIcon />
        </button>

        {/* 2. Step Back 1s */}
        <button
          type="button"
          onClick={onStepBack}
          aria-label="Step back 1 second"
          title="Step back 1 second"
          data-ocid="transport.step_back_button"
          className={BTN}
          style={btnBase()}
          {...makeHoverHandlers(false)}
        >
          <StepBackIcon />
        </button>

        {/* 3. Backward Play */}
        <button
          type="button"
          onClick={onBackwardPlay}
          aria-label="Play backwards"
          data-ocid="transport.reverse_button"
          className={BTN}
          style={btnBase(backwardActive)}
          {...makeHoverHandlers(backwardActive)}
        >
          <BackwardPlayIcon />
        </button>

        {/* 4. Pause — highlights when paused; resumes in prior direction when clicked while paused */}
        <button
          type="button"
          onClick={() => {
            if (isPaused) {
              onResume();
            } else if (isPlaying) {
              onPause();
            }
          }}
          aria-label="Pause"
          data-ocid="transport.secondary_button"
          className={BTN}
          style={btnBase(pauseActive)}
          {...makeHoverHandlers(pauseActive)}
        >
          <PauseIcon />
        </button>

        {/* 5. Forward Play */}
        <button
          type="button"
          onClick={onForwardPlay}
          aria-label="Play forward"
          data-ocid="transport.primary_button"
          className={BTN}
          style={btnBase(forwardActive)}
          {...makeHoverHandlers(forwardActive)}
        >
          <ForwardPlayIcon />
        </button>

        {/* 6. Stop */}
        <button
          type="button"
          onClick={onStop}
          aria-label="Stop"
          data-ocid="transport.delete_button"
          className={BTN}
          style={btnBase()}
          {...makeHoverHandlers(false)}
        >
          <StopIcon />
        </button>
      </div>
    </div>
  );
}
