import type { RecordingStatus } from "../hooks/useAudioCapture";
import type { Translations } from "../i18n";

interface StatusBadgeProps {
  status: RecordingStatus;
  t: Translations;
}

export function StatusBadge({ status, t }: StatusBadgeProps) {
  if (status === "idle") {
    return (
      <div className="flex items-center gap-2" data-ocid="status.panel">
        <span className="w-2 h-2 rounded-full bg-muted-foreground opacity-50" />
        <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">
          {t.status_standby}
        </span>
      </div>
    );
  }

  if (status === "paused") {
    return (
      <div className="flex items-center gap-2" data-ocid="status.panel">
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: "#F59E0B" }}
        />
        <span
          className="text-[10px] font-mono tracking-widest uppercase"
          style={{ color: "#F59E0B" }}
        >
          {t.status_paused}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" data-ocid="status.panel">
      <span
        className="w-2 h-2 rounded-full animate-pulse-dot"
        style={{ background: "#22E37A", boxShadow: "0 0 6px #22E37A" }}
      />
      <span
        className="text-[10px] font-mono tracking-widest uppercase"
        style={{ color: "#22E37A" }}
      >
        {t.status_recording}
      </span>
    </div>
  );
}
