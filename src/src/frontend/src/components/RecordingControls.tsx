import type { RecordingMode, RecordingStatus } from "../hooks/useAudioCapture";
import type { Translations } from "../i18n";

interface RecordingControlsProps {
  status: RecordingStatus;
  mode: RecordingMode;
  onSetMode: (mode: RecordingMode) => void;
  onRecord: () => void;
  onPause: () => void;
  onStop: () => void;
  recordingElapsed?: number;
  darkMode: boolean;
  t: Translations;
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "00")}:${s.toString().padStart(2, "0")}`;
}

export function RecordingControls({
  status,
  mode,
  onSetMode,
  onRecord,
  onStop,
  recordingElapsed = 0,
  darkMode,
  t,
}: RecordingControlsProps) {
  const isIdle = status === "idle";
  const isRecording = status === "recording";

  const startBgColor = mode === "record" ? "#EF4444" : "#F97316";
  const startGlow =
    mode === "record"
      ? "0 0 18px rgba(239,68,68,0.55), 0 0 40px rgba(239,68,68,0.2)"
      : "0 0 18px rgba(249,115,22,0.55), 0 0 40px rgba(249,115,22,0.2)";
  const startRingColor =
    mode === "record" ? "rgba(239,68,68,0.4)" : "rgba(249,115,22,0.4)";

  const pillBg = darkMode ? "rgba(18,26,27,0.9)" : "rgba(220,235,235,0.9)";
  const pillBorder = darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8";
  const mutedColor = darkMode ? "#A7B0B2" : "#4A6060";
  const stopBorder = darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8";
  const stopBg = darkMode ? "rgba(18,26,27,0.8)" : "rgba(220,235,235,0.8)";
  const stopIconColor = darkMode ? "#F2F6F7" : "#1A2828";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Mode toggle pill */}
      <fieldset
        className="flex items-center rounded-full border-0 m-0"
        style={{
          background: pillBg,
          outline: pillBorder,
          display: "inline-flex",
          padding: "2px",
          opacity: isIdle ? 1 : 0.5,
          pointerEvents: isIdle ? "auto" : "none",
        }}
        aria-label="Recording mode"
      >
        <legend className="sr-only">Recording mode</legend>
        <button
          type="button"
          onClick={() => onSetMode("record")}
          disabled={!isIdle}
          data-ocid="controls.tab"
          aria-pressed={mode === "record"}
          className="px-4 py-1.5 rounded-full text-[11px] font-mono tracking-widest uppercase transition-all duration-200"
          style={{
            background:
              mode === "record" ? "rgba(239,68,68,0.15)" : "transparent",
            color: mode === "record" ? "#EF4444" : mutedColor,
            border:
              mode === "record"
                ? "1px solid rgba(239,68,68,0.4)"
                : "1px solid transparent",
          }}
        >
          {t.controls_recMode}
        </button>
        <button
          type="button"
          onClick={() => onSetMode("analyze")}
          disabled={!isIdle}
          data-ocid="controls.tab"
          aria-pressed={mode === "analyze"}
          className="px-4 py-1.5 rounded-full text-[11px] font-mono tracking-widest uppercase transition-all duration-200"
          style={{
            background:
              mode === "analyze" ? "rgba(249,115,22,0.15)" : "transparent",
            color: mode === "analyze" ? "#F97316" : mutedColor,
            border:
              mode === "analyze"
                ? "1px solid rgba(249,115,22,0.4)"
                : "1px solid transparent",
          }}
        >
          {t.controls_analyzeMode}
        </button>
      </fieldset>

      {/* Control buttons */}
      <div className="flex items-center justify-center gap-6">
        {/* Start button - Red (record) or Orange (analyze) circle */}
        <div className="relative flex items-center justify-center">
          {isRecording && (
            <span
              className="absolute rounded-full animate-pulse-ring pointer-events-none"
              style={{
                width: 56,
                height: 56,
                background: "transparent",
                border: `2px solid ${startRingColor}`,
              }}
            />
          )}
          <button
            type="button"
            onClick={onRecord}
            disabled={isRecording}
            data-ocid="controls.primary_button"
            aria-label={
              mode === "analyze" ? t.controls_analyzeMode : t.controls_recMode
            }
            className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: startBgColor,
              border: "none",
              boxShadow: isRecording ? startGlow : "none",
            }}
          >
            <span
              className="w-5 h-5 rounded-full"
              style={{ background: "rgba(255,255,255,0.9)" }}
            />
          </button>
        </div>

        {/* Stop — square */}
        <button
          type="button"
          onClick={onStop}
          disabled={isIdle}
          data-ocid="controls.delete_button"
          aria-label={t.transport_stop}
          className="w-14 h-14 rounded-sm flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            border: stopBorder,
            background: stopBg,
          }}
        >
          <span
            className="w-5 h-5 rounded-sm"
            style={{ background: stopIconColor }}
          />
        </button>
      </div>

      {/* Recording timer */}
      {isRecording && (
        <span
          className="text-sm font-mono tabular-nums tracking-widest"
          style={{ color: "#22E37A" }}
          data-ocid="controls.loading_state"
        >
          {formatElapsed(recordingElapsed)}
        </span>
      )}

      {/* Status label */}
      <span
        className="text-[10px] font-mono tracking-widest uppercase"
        style={{ color: mutedColor }}
      >
        {isIdle && t.status_standby}
        {isRecording && mode === "record" && t.status_recording}
        {isRecording && mode === "analyze" && t.status_analyzing}
      </span>
    </div>
  );
}
