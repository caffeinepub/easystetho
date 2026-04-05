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

/**
 * StepBackIcon: 3/4 counter-clockwise arc with a properly tilted arrowhead.
 *
 * Arc geometry:
 *   Center (10,10), radius 6
 *   ¾ CCW arc: starts at 3 o’clock (16,10), ends at 6 o’clock (10,16)
 *   SVG path: M 16 10 A 6 6 0 1 0 10 16
 *     (large-arc=1, sweep=0 → CCW large arc = 270°)
 *
 * Tangent at end point (10,16) for CCW motion:
 *   Parametric: x=10+6cosθ, y=10+6sinθ, θ=π/2 at 6-o’clock
 *   CCW = θ decreasing, dx/dθ’ = +6sinθ = +6, dy/dθ’ = −6cosθ = 0
 *   → tangent points RIGHT (+x direction)
 *
 * Arrowhead at (10,16) pointing RIGHT:
 *   Tip at (10,16), wings going up-left (8,14) and down-left (8,18)
 */
function StepBackIcon() {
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
      {/* ¾ counter-clockwise arc: 3-o’clock to 6-o’clock via top, left, bottom */}
      <path d="M 16 10 A 6 6 0 1 0 10 16" />
      {/* Arrowhead at (10,16) pointing RIGHT (tangent direction of CCW arc at 6 o’clock) */}
      <polyline points="8,14 10,16 8,18" />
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
