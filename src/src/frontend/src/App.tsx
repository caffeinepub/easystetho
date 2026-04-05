import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";
import { useEffect, useState } from "react";
import { DisplayToggle } from "./components/DisplayToggle";
import { RecordingControls } from "./components/RecordingControls";
import { RecordingHistory } from "./components/RecordingHistory";
import { RecordingMetadataSheet } from "./components/RecordingMetadataSheet";
import { SpectrumCanvas } from "./components/SpectrumCanvas";
import { WaveformCanvas } from "./components/WaveformCanvas";
import {
  type RecordingSession,
  useAudioCapture,
} from "./hooks/useAudioCapture";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useDeleteRecording,
  useGetRecordings,
  useRenameRecording,
  useSaveRecording,
  useUpdateQaFlag,
  useUpdateRecordingMetadata,
} from "./hooks/useQueries";
import { type Language, getTranslations } from "./i18n";
import { getStorageClient } from "./utils/getStorageClient";
import { blobToWav } from "./utils/wavEncoder";

const SPEEDS = [0.1, 0.25, 0.5, 1, 2];

function EkgIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 16"
      className={className}
      fill="none"
      aria-label="EKG line logo"
      role="img"
    >
      <title>EKG line logo</title>
      <polyline
        points="0,8 6,8 9,2 12,14 15,8 21,8 24,1 27,15 30,8 40,8"
        stroke="#22E37A"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MenuIcon({ darkMode }: { darkMode: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      stroke={darkMode ? "#A7B0B2" : "#4A6060"}
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-label="Menu"
      role="img"
    >
      <title>Menu</title>
      <line x1="3" y1="5" x2="17" y2="5" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <line x1="3" y1="15" x2="17" y2="15" />
    </svg>
  );
}

function TopBar({
  darkMode,
  menuContent,
}: {
  darkMode: boolean;
  menuContent: React.ReactNode;
}) {
  return (
    <header
      className="sticky top-0 z-50 flex items-center justify-between px-4 py-3"
      style={{
        background: darkMode ? "rgba(11,15,14,0.92)" : "rgba(242,246,247,0.92)",
        borderBottom: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
        backdropFilter: "blur(12px)",
      }}
      data-ocid="nav.panel"
    >
      <div className="flex items-center gap-2.5">
        <EkgIcon className="w-9 h-4" />
        <span
          className="font-bold tracking-widest uppercase text-sm"
          style={{
            color: darkMode ? "#F2F6F7" : "#1A2828",
            letterSpacing: "0.18em",
          }}
        >
          EASYSTETHO
        </span>
      </div>

      <Sheet>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label="Open menu"
            data-ocid="nav.open_modal_button"
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
            style={{
              border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
            }}
          >
            <MenuIcon darkMode={darkMode} />
          </button>
        </SheetTrigger>
        {menuContent}
      </Sheet>
    </header>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [pendingSession, setPendingSession] = useState<RecordingSession | null>(
    null,
  );
  const [editingSession, setEditingSession] = useState<RecordingSession | null>(
    null,
  );
  const [exportFormat, setExportFormat] = useState<"json" | "csv">("json");
  const [language, setLanguage] = useState<Language>("en");
  const [showInfoModal, setShowInfoModal] = useState(false);

  const t = getTranslations(language);

  const toggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled);
    document.documentElement.classList.toggle("light", !enabled);
  };

  const { identity, login, clear, isInitializing, isLoggingIn } =
    useInternetIdentity();

  const truncatedPrincipal = identity
    ? (() => {
        const p = identity.getPrincipal().toString();
        return p.length > 16 ? `${p.slice(0, 8)}\u2026${p.slice(-4)}` : p;
      })()
    : null;

  const {
    status,
    mode,
    setMode,
    analyser,
    error,
    history,
    setHistory,
    currentlyPlayingId,
    recordingElapsed,
    selectedSessionId,
    playbackPaused,
    playbackSpeed,
    playbackPosition,
    selectSession,
    pausePlayback,
    resumePlayback,
    setPlaybackSpeed,
    rewindPlayback,
    stepBackPlayback,
    startRecording,
    pauseRecording,
    stopRecording,
    isPlayingReversed,
    reversePlaySession,
    replaySession,
    forwardPlaySession,
    stopPlayback,
    renameSession,
    deleteSession,
    updateSession,
  } = useAudioCapture({
    onSessionCreated: (s) => setPendingSession(s),
  });

  // Backend hooks
  const saveRecordingMutation = useSaveRecording();
  const updateQaFlagMutation = useUpdateQaFlag();
  const renameRecordingMutation = useRenameRecording();
  const updateMetadataMutation = useUpdateRecordingMetadata();
  const deleteRecordingMutation = useDeleteRecording();
  const { data: backendRecordings } = useGetRecordings();

  // Merge backend recordings into local history on mount (backend takes precedence)
  useEffect(() => {
    if (!backendRecordings || backendRecordings.length === 0 || !identity)
      return;
    setHistory((prev) => {
      // Sessions that exist in the backend
      const backendMapped: RecordingSession[] = backendRecordings.map((r) => {
        const existing = prev.find((s) => s.backendId === r.id);
        return {
          id: existing?.id ?? crypto.randomUUID(),
          backendId: r.id,
          name: r.name,
          timestamp: new Date(Number(r.timestamp)),
          duration: r.duration,
          bpm: r.bpm,
          audioBlob:
            existing?.audioBlob ?? new Blob([], { type: "audio/webm" }),
          smartphoneModel: r.smartphoneModel,
          micGainSetting:
            r.micGainSetting.__kind__ === "Some"
              ? r.micGainSetting.value
              : null,
          sampleRate: r.sampleRate,
          clippingFlag: r.clippingFlag,
          meanLoudness:
            r.meanLoudness.__kind__ === "Some" ? r.meanLoudness.value : null,
          snrEstimate:
            r.snrEstimate.__kind__ === "Some" ? r.snrEstimate.value : null,
          patientPseudonym: r.patientPseudonym,
          patientAge:
            r.patientAge.__kind__ === "Some"
              ? Number(r.patientAge.value)
              : null,
          patientSex:
            r.patientSex.__kind__ === "Some" ? r.patientSex.value : null,
          patientWeight:
            r.patientWeight.__kind__ === "Some" ? r.patientWeight.value : null,
          stethoscopeLocation: r.stethoscopeLocation,
          stethoscopeLocationOther:
            r.stethoscopeLocationOther.__kind__ === "Some"
              ? r.stethoscopeLocationOther.value
              : null,
          suspectedDisease: r.suspectedDisease,
          suspectedDiseaseOther:
            r.suspectedDiseaseOther.__kind__ === "Some"
              ? r.suspectedDiseaseOther.value
              : null,
          position: r.position,
          breathingState: r.breathingState,
          qaFlag:
            r.qaFlag.__kind__ === "Some"
              ? (r.qaFlag.value.__kind__ as "representative" | "do_not_use")
              : null,
          remarks: (r as { remarks?: string | null }).remarks ?? null,
          audioStorageKey:
            r.audioStorageKey.__kind__ === "Some"
              ? r.audioStorageKey.value
              : null,
        };
      });

      // Add any local-only sessions (not yet saved to backend)
      const localOnly = prev.filter((s) => s.backendId === null);
      return [...localOnly, ...backendMapped].slice(0, 20);
    });
  }, [backendRecordings, identity, setHistory]);

  // Handle metadata sheet save
  const handleMetadataSave = async (updated: RecordingSession) => {
    updateSession(updated.id, updated);
    setPendingSession(null);
    // Save to backend
    if (identity) {
      try {
        const backendId = await saveRecordingMutation.mutateAsync(updated);
        updateSession(updated.id, { backendId });
      } catch {
        // Silently fail — recording stays in local state
      }
    }
  };

  // Wrap rename to also call backend
  const handleRename = (id: string, name: string) => {
    renameSession(id, name);
    const session = history.find((s) => s.id === id);
    if (session?.backendId) {
      renameRecordingMutation.mutate({ id: session.backendId, name });
    }
  };

  // Wrap delete to also call backend
  const handleDelete = (id: string) => {
    const session = history.find((s) => s.id === id);
    deleteSession(id);
    if (session?.backendId) {
      deleteRecordingMutation.mutate(session.backendId);
    }
  };

  // Wrap updateSession to also sync QA flag / metadata to backend
  const handleUpdateSession = (
    id: string,
    updates: Partial<RecordingSession>,
  ) => {
    updateSession(id, updates);
    const session = history.find((s) => s.id === id);
    if (session?.backendId) {
      if ("qaFlag" in updates) {
        updateQaFlagMutation.mutate({
          id: session.backendId,
          flag: updates.qaFlag ?? null,
        });
      } else {
        // General metadata update
        const merged = { ...session, ...updates };
        updateMetadataMutation.mutate({
          id: session.backendId,
          session: merged,
        });
      }
    }
  };

  // Export session data as JSON or CSV
  const handleExport = () => {
    if (history.length === 0) return;
    const data = history.map((s) => ({
      name: s.name,
      timestamp: s.timestamp.toISOString(),
      duration: s.duration,
      bpm: s.bpm,
      smartphoneModel: s.smartphoneModel,
      sampleRate: s.sampleRate,
      micGainSetting: s.micGainSetting,
      clippingFlag: s.clippingFlag,
      meanLoudness: s.meanLoudness,
      snrEstimate: s.snrEstimate,
      patientPseudonym: s.patientPseudonym,
      patientAge: s.patientAge,
      patientSex: s.patientSex,
      patientWeight: s.patientWeight,
      stethoscopeLocation: s.stethoscopeLocation,
      stethoscopeLocationOther: s.stethoscopeLocationOther,
      suspectedDisease: s.suspectedDisease,
      suspectedDiseaseOther: s.suspectedDiseaseOther,
      position: s.position,
      breathingState: s.breathingState,
      qaFlag: s.qaFlag,
      remarks: s.remarks ?? null,
    }));

    let content: string;
    let filename: string;
    let mimeType: string;

    if (exportFormat === "json") {
      content = JSON.stringify(data, null, 2);
      filename = `easystetho-export-${new Date().toISOString().slice(0, 10)}.json`;
      mimeType = "application/json";
    } else {
      const headers = Object.keys(data[0]);
      const rows = data.map((row) =>
        headers
          .map((h) => {
            const val = row[h as keyof typeof row];
            if (val === null || val === undefined) return "";
            const str = String(val);
            return str.includes(",") || str.includes('"') || str.includes("\n")
              ? `"${str.replace(/"/g, '""')}"`
              : str;
          })
          .join(","),
      );
      content = [headers.join(","), ...rows].join("\n");
      filename = `easystetho-export-${new Date().toISOString().slice(0, 10)}.csv`;
      mimeType = "text/csv";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Batch download all recordings as WAV
  const handleBatchDownload = async () => {
    if (history.length === 0) return;
    for (const session of history) {
      let rawBlob: Blob | null =
        session.audioBlob?.size > 0 ? session.audioBlob : null;
      if (!rawBlob && session.audioStorageKey) {
        try {
          const storageClient = await getStorageClient();
          if (storageClient) {
            const url = await storageClient.getDirectURL(
              session.audioStorageKey,
            );
            const resp = await fetch(url);
            if (resp.ok) rawBlob = await resp.blob();
          }
        } catch {
          /* skip */
        }
      }
      if (!rawBlob) continue;
      try {
        const wavBlob = await blobToWav(rawBlob);
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${session.name}.wav`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        await new Promise<void>((r) => setTimeout(r, 600));
      } catch {
        /* skip */
      }
    }
  };

  const [displayView, setDisplayView] = useState<"waveform" | "spectrum">(
    "waveform",
  );
  const isActive = status === "recording" || currentlyPlayingId !== null;
  const showFiles = mode === "record" || history.length > 0;

  const labelColor = darkMode ? "#A7B0B2" : "#4A6060";
  const activeColor = "#22E37A";
  const border = darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0";

  // Shared menu sheet content (used in both logged-in and login screens)
  const menuSheetContent = (
    <SheetContent
      side="right"
      className="w-72 overflow-y-auto"
      style={{
        background: darkMode ? "#121A1B" : "#F2F6F7",
        borderLeft: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
      }}
      data-ocid="nav.sheet"
    >
      <SheetHeader className="mb-6">
        <SheetTitle
          className="text-left text-sm font-mono tracking-widest uppercase"
          style={{ color: "#22E37A" }}
        >
          MENU
        </SheetTitle>
      </SheetHeader>

      <div className="flex flex-col gap-5">
        {/* Dark / Light Mode Toggle */}
        <div
          className="rounded-lg p-4"
          style={{
            background: darkMode
              ? "rgba(30,43,43,0.4)"
              : "rgba(200,220,220,0.3)",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
          }}
        >
          <div
            className="text-xs font-semibold mb-3"
            style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
          >
            {t.menu_appearance}
          </div>
          <div className="flex items-center justify-between">
            <Label
              htmlFor="dark-mode-switch"
              className="text-[11px] font-mono"
              style={{ color: labelColor }}
            >
              {darkMode ? t.menu_darkMode : t.menu_lightMode}
            </Label>
            <Switch
              id="dark-mode-switch"
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              data-ocid="nav.switch"
            />
          </div>
        </div>

        {/* Playback Speed */}
        <div
          className="rounded-lg p-4"
          style={{
            background: darkMode
              ? "rgba(30,43,43,0.4)"
              : "rgba(200,220,220,0.3)",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
          }}
        >
          <div
            className="text-xs font-semibold mb-3"
            style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
          >
            {t.menu_playbackSpeed}
          </div>
          <div className="flex gap-2 flex-wrap">
            {SPEEDS.map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setPlaybackSpeed(speed)}
                data-ocid="nav.action_button"
                className="text-[11px] font-mono px-3 py-1.5 rounded-md transition-all duration-150"
                style={{
                  background:
                    playbackSpeed === speed
                      ? "rgba(34,227,122,0.18)"
                      : darkMode
                        ? "rgba(30,51,51,0.4)"
                        : "rgba(190,215,215,0.4)",
                  border:
                    playbackSpeed === speed
                      ? "1px solid rgba(34,227,122,0.5)"
                      : darkMode
                        ? "1px solid #1E3333"
                        : "1px solid #B8CECE",
                  color: playbackSpeed === speed ? activeColor : labelColor,
                }}
              >
                {speed === 1 ? "1\u00d7" : `${speed}\u00d7`}
              </button>
            ))}
          </div>
        </div>

        {/* Export Session Data */}
        <div
          className="rounded-lg p-4"
          style={{
            background: darkMode
              ? "rgba(30,43,43,0.4)"
              : "rgba(200,220,220,0.3)",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
          }}
        >
          <div
            className="text-xs font-semibold mb-3"
            style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
          >
            {t.menu_recordingInfoExport}
          </div>
          {/* Format selector */}
          <div className="flex gap-2 mb-3">
            {(["json", "csv"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setExportFormat(fmt)}
                data-ocid="nav.toggle"
                className="text-[11px] font-mono px-3 py-1.5 rounded-md transition-all duration-150"
                style={{
                  background:
                    exportFormat === fmt
                      ? "rgba(34,227,122,0.18)"
                      : darkMode
                        ? "rgba(30,51,51,0.4)"
                        : "rgba(190,215,215,0.4)",
                  border:
                    exportFormat === fmt
                      ? "1px solid rgba(34,227,122,0.5)"
                      : darkMode
                        ? "1px solid #1E3333"
                        : "1px solid #B8CECE",
                  color: exportFormat === fmt ? activeColor : labelColor,
                }}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
          {/* Export button */}
          <button
            type="button"
            onClick={handleExport}
            data-ocid="nav.primary_button"
            disabled={history.length === 0}
            className="w-full text-[11px] font-mono py-2 rounded-md transition-all duration-150 disabled:opacity-40"
            style={{
              background: "rgba(34,227,122,0.12)",
              border: "1px solid rgba(34,227,122,0.35)",
              color: "#22E37A",
            }}
          >
            {t.menu_exportBtn.replace("{n}", String(history.length))}
          </button>

          {/* Batch Download */}
          <div className="mt-4 pt-4" style={{ borderTop: border }}>
            <span
              className="text-[10px] font-mono tracking-widest uppercase"
              style={{ color: labelColor }}
            >
              {t.menu_batchDownload}
            </span>
            <button
              type="button"
              onClick={handleBatchDownload}
              disabled={history.length === 0}
              data-ocid="nav.secondary_button"
              className="mt-2 w-full h-9 rounded-lg text-xs font-mono font-semibold transition-all duration-200"
              style={{
                background:
                  history.length > 0 ? "rgba(34,227,122,0.12)" : "transparent",
                border:
                  history.length > 0
                    ? "1px solid rgba(34,227,122,0.35)"
                    : border,
                color: history.length > 0 ? "#22E37A" : labelColor,
                opacity: history.length === 0 ? 0.5 : 1,
                cursor: history.length === 0 ? "default" : "pointer",
              }}
            >
              {t.menu_downloadAll.replace("{n}", String(history.length))}
            </button>
          </div>
        </div>

        {/* Language */}
        <div
          className="rounded-lg p-4"
          style={{
            background: darkMode
              ? "rgba(30,43,43,0.4)"
              : "rgba(200,220,220,0.3)",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
          }}
        >
          <div
            className="text-xs font-semibold mb-3"
            style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
          >
            {t.menu_language}
          </div>
          <div className="flex gap-2">
            {(
              [
                { code: "en", flag: "\uD83C\uDDEC\uD83C\uDDE7", label: "EN" },
                { code: "de", flag: "\uD83C\uDDE9\uD83C\uDDEA", label: "DE" },
                { code: "fr", flag: "\uD83C\uDDEB\uD83C\uDDF7", label: "FR" },
                { code: "es", flag: "\uD83C\uDDEA\uD83C\uDDF8", label: "ES" },
              ] as const
            ).map(({ code, flag, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                data-ocid="nav.toggle"
                className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-md text-[11px] font-mono transition-all duration-150"
                style={{
                  background:
                    language === code
                      ? "rgba(34,227,122,0.18)"
                      : darkMode
                        ? "rgba(30,51,51,0.4)"
                        : "rgba(190,215,215,0.4)",
                  border:
                    language === code
                      ? "1px solid rgba(34,227,122,0.5)"
                      : darkMode
                        ? "1px solid #1E3333"
                        : "1px solid #B8CECE",
                  color: language === code ? "#22E37A" : labelColor,
                }}
              >
                <span className="text-base leading-none">{flag}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Profile + Logout */}
        {identity && (
          <div
            className="rounded-lg p-4"
            style={{
              background: darkMode
                ? "rgba(30,43,43,0.4)"
                : "rgba(200,220,220,0.3)",
              border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
            }}
          >
            <div
              className="text-xs font-semibold mb-2"
              style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
            >
              {t.menu_profile}
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0"
                style={{
                  background: "rgba(34,227,122,0.15)",
                  border: "1px solid rgba(34,227,122,0.3)",
                  color: "#22E37A",
                }}
              >
                ID
              </div>
              <div className="flex flex-col min-w-0">
                <span
                  className="text-[10px] font-mono truncate"
                  style={{ color: labelColor }}
                >
                  {truncatedPrincipal}
                </span>
                <span
                  className="text-[9px] font-mono"
                  style={{
                    color: darkMode
                      ? "rgba(167,176,178,0.5)"
                      : "rgba(74,96,96,0.5)",
                  }}
                >
                  {t.menu_internetIdentity}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => clear()}
              data-ocid="nav.logout_button"
              className="w-full text-[11px] font-mono py-2 rounded-md transition-all duration-150"
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.25)",
                color: "#EF4444",
              }}
            >
              {t.menu_logout}
            </button>
          </div>
        )}

        {/* About EasyStetho */}
        <div
          className="rounded-lg p-3"
          style={{
            background: darkMode
              ? "rgba(30,43,43,0.4)"
              : "rgba(200,220,220,0.3)",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #D4E0E0",
          }}
        >
          <div
            className="text-xs font-semibold mb-1"
            style={{ color: darkMode ? "#F2F6F7" : "#1A2828" }}
          >
            {t.menu_about}
          </div>
          <div
            className="text-[11px] leading-relaxed mb-3"
            style={{ color: labelColor }}
          >
            {t.menu_aboutDesc}
          </div>
          <button
            type="button"
            onClick={() => setShowInfoModal(true)}
            data-ocid="nav.info_button"
            className="w-full text-[11px] font-mono py-2 rounded-md transition-all duration-150"
            style={{
              background: "rgba(34,227,122,0.08)",
              border: "1px solid rgba(34,227,122,0.25)",
              color: "#22E37A",
            }}
          >
            {t.menu_appInfoBtn}
          </button>
        </div>
      </div>
    </SheetContent>
  );

  // ── INITIALIZING SCREEN ──────────────────────────────────────────────────────────
  if (isInitializing) {
    return (
      <div
        className="min-h-screen radial-bg flex flex-col items-center justify-center gap-3"
        style={{ background: darkMode ? "#0B0F0E" : "#F2F6F7" }}
      >
        <EkgIcon className="w-16 h-7 animate-pulse" />
        <span
          className="text-[11px] font-mono tracking-widest"
          style={{ color: "#22E37A" }}
        >
          {t.login_initializing}
        </span>
      </div>
    );
  }

  // ── LOGIN SCREEN ──────────────────────────────────────────────────────
  if (!identity) {
    return (
      <div
        className="min-h-screen radial-bg flex flex-col"
        style={{ background: darkMode ? "#0B0F0E" : "#F2F6F7" }}
      >
        <TopBar darkMode={darkMode} menuContent={menuSheetContent} />

        <main className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-5 w-full max-w-sm"
          >
            {/* Logo + title */}
            <div className="flex flex-col items-center gap-2">
              <EkgIcon className="w-20 h-9" />
              <span
                className="font-bold tracking-widest uppercase text-lg"
                style={{
                  color: darkMode ? "#F2F6F7" : "#1A2828",
                  letterSpacing: "0.2em",
                }}
              >
                EASYSTETHO
              </span>
              <p
                className="text-xs font-mono text-center"
                style={{ color: darkMode ? "#A7B0B2" : "#4A6060" }}
              >
                {t.login_subtitle}
              </p>
            </div>

            {/* Login card */}
            <div
              className="rounded-xl p-6 w-full"
              style={{
                background: darkMode ? "#121A1B" : "#EEF4F4",
                border: darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8",
              }}
            >
              <button
                type="button"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="login.primary_button"
                className="w-full py-3 rounded-lg text-sm font-mono tracking-wider transition-all duration-200 disabled:opacity-60 hover:brightness-110"
                style={{
                  background: "rgba(34,227,122,0.12)",
                  border: "1px solid rgba(34,227,122,0.35)",
                  color: "#22E37A",
                }}
              >
                {isLoggingIn ? t.login_connecting : t.login_button}
              </button>
              <p
                className="text-[10px] font-mono text-center mt-4"
                style={{
                  color: darkMode
                    ? "rgba(167,176,178,0.5)"
                    : "rgba(74,96,96,0.5)",
                }}
              >
                {t.login_privacy}
              </p>
            </div>
          </motion.div>
        </main>

        <footer className="text-center py-6 px-4">
          <span
            className="text-[11px] font-mono"
            style={{
              color: darkMode ? "rgba(167,176,178,0.35)" : "rgba(74,96,96,0.5)",
            }}
          >
            \u00a9 {new Date().getFullYear()} EasyStetho \u00b7{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(34,227,122,0.6)" }}
            >
              caffeine.ai
            </a>
          </span>
        </footer>
      </div>
    );
  }

  // ── MAIN APP ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen radial-bg flex flex-col">
      {/* ── TOP BAR ── */}
      <TopBar darkMode={darkMode} menuContent={menuSheetContent} />

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 flex flex-col px-4 py-5 gap-5 max-w-lg mx-auto w-full">
        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              className="px-4 py-3 rounded-lg text-xs font-mono"
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.25)",
                color: "#FCA5A5",
              }}
              data-ocid="error.error_state"
            >
              \u26a0 {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── SECTION: CONTROLS ── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-3"
        >
          <SectionLabel darkMode={darkMode}>{t.section_controls}</SectionLabel>
          <div
            className="rounded-xl p-5"
            style={{
              background: darkMode ? "#121A1B" : "#EEF4F4",
              border: darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8",
            }}
          >
            <RecordingControls
              status={status}
              mode={mode}
              darkMode={darkMode}
              onSetMode={setMode}
              onRecord={startRecording}
              onPause={pauseRecording}
              onStop={stopRecording}
              recordingElapsed={recordingElapsed}
              t={t}
            />
          </div>
        </motion.section>

        <Divider darkMode={darkMode} />

        {/* ── SECTION: SIGNAL ── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <SectionLabel darkMode={darkMode}>{t.section_signal}</SectionLabel>
            <DisplayToggle
              view={displayView}
              onChange={setDisplayView}
              darkMode={darkMode}
            />
          </div>
          <div
            className="rounded-xl overflow-hidden relative"
            style={{
              background: darkMode ? "#0B0F0E" : "#E0ECEC",
              border: darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8",
              height: 220,
            }}
            data-ocid="signal.panel"
          >
            <AnimatePresence mode="wait">
              {displayView === "waveform" ? (
                <motion.div
                  key="waveform"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full h-full"
                >
                  <WaveformCanvas
                    analyser={analyser}
                    isActive={isActive}
                    darkMode={darkMode}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="spectrum"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full h-full"
                >
                  <SpectrumCanvas
                    analyser={analyser}
                    isActive={isActive}
                    darkMode={darkMode}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* ── SECTION: RECORDINGS ── */}
        <AnimatePresence>
          {showFiles && (
            <motion.section
              key="recordings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, delay: 0.18 }}
              className="flex flex-col gap-3"
              data-ocid="recordings.section"
            >
              <Divider darkMode={darkMode} />
              <SectionLabel darkMode={darkMode}>
                {t.section_recordings}
              </SectionLabel>
              <RecordingHistory
                sessions={history}
                onReplay={replaySession}
                onDelete={handleDelete}
                onRename={handleRename}
                onUpdateSession={handleUpdateSession}
                onEditMetadata={(session) => setEditingSession(session)}
                currentlyPlayingId={currentlyPlayingId}
                onStop={stopPlayback}
                darkMode={darkMode}
                isRecordingOrAnalyzing={
                  status === "recording" || status === "paused"
                }
                selectedSessionId={selectedSessionId}
                onSelectSession={selectSession}
                playbackPaused={playbackPaused}
                playbackSpeed={playbackSpeed}
                playbackPosition={playbackPosition}
                onPause={pausePlayback}
                onResume={resumePlayback}
                onRewind={rewindPlayback}
                onStepBack={stepBackPlayback}
                isPlayingReversed={isPlayingReversed}
                onReversePlay={reversePlaySession}
                onForwardPlay={forwardPlaySession}
                t={t}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* ── FOOTER ── */}
      <footer className="text-center py-6 px-4">
        <span
          className="text-[11px] font-mono"
          style={{
            color: darkMode ? "rgba(167,176,178,0.35)" : "rgba(74,96,96,0.5)",
          }}
        >
          \u00a9 {new Date().getFullYear()} EasyStetho \u00b7{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "rgba(34,227,122,0.6)" }}
          >
            caffeine.ai
          </a>
        </span>
      </footer>

      {/* ── METADATA SHEET (new recording) ── */}
      <RecordingMetadataSheet
        open={!!pendingSession}
        session={pendingSession}
        onSave={handleMetadataSave}
        darkMode={darkMode}
        t={t}
      />

      {/* ── METADATA SHEET (edit existing) ── */}
      <RecordingMetadataSheet
        open={!!editingSession}
        session={editingSession}
        onSave={(updated) => {
          handleUpdateSession(updated.id, updated);
          setEditingSession(null);
        }}
        onClose={() => setEditingSession(null)}
        darkMode={darkMode}
        isEditing
        t={t}
      />

      {/* ── INFO MODAL ── */}
      <Dialog open={showInfoModal} onOpenChange={setShowInfoModal}>
        <DialogContent
          className="max-h-[80vh] overflow-y-auto"
          style={{
            background: darkMode ? "#121A1B" : "#F2F6F7",
            border: darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8",
            color: darkMode ? "#F2F6F7" : "#1A2828",
          }}
          data-ocid="nav.dialog"
        >
          <DialogHeader>
            <DialogTitle style={{ color: "#22E37A" }}>
              {t.info_title}
            </DialogTitle>
          </DialogHeader>
          <div
            className="flex flex-col gap-4 text-[12px] leading-relaxed"
            style={{ color: darkMode ? "#A7B0B2" : "#4A6060" }}
          >
            <InfoSection
              title={t.info_about_title}
              content={t.info_about_content}
            />
            <InfoSection
              title={t.info_recording_title}
              content={t.info_recording_content}
            />
            <InfoSection
              title={t.info_playback_title}
              content={t.info_playback_content}
            />
            <InfoSection
              title={t.info_metadata_title}
              content={t.info_metadata_content}
            />
            <InfoSection
              title={t.info_privacy_title}
              content={t.info_privacy_content}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowInfoModal(false)}
            data-ocid="nav.close_button"
            className="mt-4 w-full py-2 rounded-md text-xs font-mono"
            style={{
              background: "rgba(34,227,122,0.12)",
              border: "1px solid rgba(34,227,122,0.35)",
              color: "#22E37A",
            }}
          >
            {t.info_close}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoSection({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <div
        style={{ color: "#22E37A", fontWeight: 600 }}
        className="text-[11px] font-mono mb-1"
      >
        {title}
      </div>
      <p>{content}</p>
    </div>
  );
}

function SectionLabel({
  children,
  darkMode,
}: { children: React.ReactNode; darkMode: boolean }) {
  return (
    <span
      className="text-[10px] font-mono tracking-widest uppercase px-0.5"
      style={{
        color: darkMode ? "rgba(167,176,178,0.5)" : "rgba(74,96,96,0.6)",
      }}
    >
      {children}
    </span>
  );
}

function Divider({ darkMode }: { darkMode: boolean }) {
  return (
    <div
      className="h-px w-full"
      style={{ background: darkMode ? "#1E2B2B" : "#C8D8D8" }}
    />
  );
}
