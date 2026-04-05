interface DisplayToggleProps {
  view: "waveform" | "spectrum";
  onChange: (v: "waveform" | "spectrum") => void;
  darkMode: boolean;
}

export function DisplayToggle({
  view,
  onChange,
  darkMode,
}: DisplayToggleProps) {
  return (
    <fieldset
      className="flex items-center rounded-full p-0.5 gap-0 border-0 m-0"
      style={{
        background: darkMode ? "rgba(18,26,27,0.9)" : "rgba(220,235,235,0.9)",
        outline: darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8",
        display: "inline-flex",
        padding: "2px",
      }}
      aria-label="Display mode"
    >
      <legend className="sr-only">Display mode</legend>
      <button
        type="button"
        onClick={() => onChange("waveform")}
        data-ocid="display.tab"
        aria-pressed={view === "waveform"}
        className="px-4 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase transition-all duration-200"
        style={{
          background:
            view === "waveform" ? "rgba(34,227,122,0.15)" : "transparent",
          color:
            view === "waveform" ? "#22E37A" : darkMode ? "#A7B0B2" : "#4A6060",
          border:
            view === "waveform"
              ? "1px solid rgba(34,227,122,0.4)"
              : "1px solid transparent",
          boxShadow:
            view === "waveform" ? "0 0 8px rgba(34,227,122,0.2)" : "none",
        }}
      >
        WAVE
      </button>
      <button
        type="button"
        onClick={() => onChange("spectrum")}
        data-ocid="display.tab"
        aria-pressed={view === "spectrum"}
        className="px-4 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase transition-all duration-200"
        style={{
          background:
            view === "spectrum" ? "rgba(34,227,122,0.15)" : "transparent",
          color:
            view === "spectrum" ? "#22E37A" : darkMode ? "#A7B0B2" : "#4A6060",
          border:
            view === "spectrum"
              ? "1px solid rgba(34,227,122,0.4)"
              : "1px solid transparent",
          boxShadow:
            view === "spectrum" ? "0 0 8px rgba(34,227,122,0.2)" : "none",
        }}
      >
        FFT
      </button>
    </fieldset>
  );
}
