import { ScrollArea } from "@/components/ui/scroll-area";
import { useRef, useState } from "react";
import type { RecordingSession } from "../hooks/useAudioCapture";
import type { Translations } from "../i18n";
import { getStorageClient } from "../utils/getStorageClient";
import { blobToWav } from "../utils/wavEncoder";
import type { WavMetadata } from "../utils/wavEncoder";
import { TransportDeck } from "./TransportDeck";

interface RecordingHistoryProps {
  sessions: RecordingSession[];
  onReplay: (session: RecordingSession) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onUpdateSession: (id: string, updates: Partial<RecordingSession>) => void;
  onEditMetadata: (session: RecordingSession) => void;
  currentlyPlayingId: string | null;
  onStop: () => void;
  darkMode: boolean;
  isRecordingOrAnalyzing: boolean;
  // Transport props
  selectedSessionId: string | null;
  onSelectSession: (id: string | null) => void;
  playbackPaused: boolean;
  playbackSpeed: number;
  playbackPosition: number;
  onPause: () => void;
  onResume: () => void;
  onRewind: () => void;
  onStepBack: () => void;
  isPlayingReversed: boolean;
  onReversePlay: (session: RecordingSession, fromPosition?: number) => void;
  onForwardPlay: (session: RecordingSession, fromPosition?: number) => void;
  t: Translations;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function resolveAudioBlob(
  session: RecordingSession,
): Promise<Blob | null> {
  if (session.audioBlob && session.audioBlob.size > 0) return session.audioBlob;
  if (session.audioStorageKey) {
    try {
      const storageClient = await getStorageClient();
      const url = await storageClient.getDirectURL(session.audioStorageKey);
      const response = await fetch(url);
      if (response.ok) return await response.blob();
    } catch {
      /* ignore */
    }
  }
  return null;
}

function buildWavMeta(session: RecordingSession): WavMetadata {
  const parts: string[] = [];
  if (session.patientPseudonym)
    parts.push(`Patient: ${session.patientPseudonym}`);
  if (session.stethoscopeLocation)
    parts.push(`Location: ${session.stethoscopeLocation}`);
  if (session.suspectedDisease)
    parts.push(`Diagnosis: ${session.suspectedDisease}`);
  if (session.position) parts.push(`Position: ${session.position}`);
  if (session.breathingState)
    parts.push(`Breathing: ${session.breathingState}`);
  if (session.clippingFlag) parts.push("Clipping detected");
  if (session.meanLoudness != null)
    parts.push(`Loudness: ${session.meanLoudness.toFixed(1)} dBFS`);
  if (session.snrEstimate != null)
    parts.push(`SNR: ${session.snrEstimate.toFixed(1)} dB`);
  if (session.remarks) parts.push(`Remarks: ${session.remarks}`);
  return {
    title: session.name,
    artist: session.patientPseudonym || "EasyStetho",
    comment: parts.join(" | "),
    date: session.timestamp.toISOString().slice(0, 10),
    genre: "Medical Audio",
  };
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 14 14"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Download"
      role="img"
    >
      <title>Download</title>
      <line x1="7" y1="2" x2="7" y2="9" />
      <polyline points="4,7 7,10 10,7" />
      <line x1="2" y1="12" x2="12" y2="12" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      viewBox="0 0 14 14"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Edit metadata"
      role="img"
    >
      <title>Edit metadata</title>
      <path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" />
      <line x1="8" y1="4" x2="10" y2="6" />
    </svg>
  );
}

/** Cycle QA flag: null → representative → do_not_use → null */
function nextQaFlag(
  current: RecordingSession["qaFlag"],
): RecordingSession["qaFlag"] {
  if (current === null) return "representative";
  if (current === "representative") return "do_not_use";
  return null;
}

function QaFlagPill({
  qaFlag,
  onToggle,
  darkMode,
  t,
}: {
  qaFlag: RecordingSession["qaFlag"];
  onToggle: () => void;
  darkMode: boolean;
  t: Translations;
}) {
  let bg: string;
  let borderColor: string;
  let textColor: string;
  let label: string;

  if (qaFlag === "representative") {
    bg = "rgba(34,227,122,0.12)";
    borderColor = "rgba(34,227,122,0.4)";
    textColor = "#22E37A";
    label = t.qa_rep;
  } else if (qaFlag === "do_not_use") {
    bg = "rgba(239,68,68,0.12)";
    borderColor = "rgba(239,68,68,0.4)";
    textColor = "#EF4444";
    label = t.qa_skip;
  } else {
    bg = darkMode ? "rgba(30,43,43,0.4)" : "rgba(200,220,220,0.4)";
    borderColor = darkMode ? "#1E2B2B" : "#C8D8D8";
    textColor = darkMode ? "#A7B0B2" : "#4A6060";
    label = t.qa_flag;
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="text-[9px] font-mono px-1.5 py-0.5 rounded-full transition-all duration-200 hover:opacity-80"
      style={{
        background: bg,
        border: `1px solid ${borderColor}`,
        color: textColor,
        lineHeight: 1.4,
      }}
      aria-label={`QA flag: ${label}`}
    >
      {label}
    </button>
  );
}

function SessionRow({
  session,
  index,
  isPlaying,
  isSelected,
  isRecordingOrAnalyzing,
  onDelete,
  onRename,
  onSelect,
  onUpdateSession,
  onEditMetadata,
  darkMode,
  t,
}: {
  session: RecordingSession;
  index: number;
  isPlaying: boolean;
  isSelected: boolean;
  isRecordingOrAnalyzing: boolean;
  onReplay: (session: RecordingSession) => void;
  onStop: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onSelect: (id: string) => void;
  onUpdateSession: (id: string, updates: Partial<RecordingSession>) => void;
  onEditMetadata: (session: RecordingSession) => void;
  darkMode: boolean;
  t: Translations;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(session.name);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleNameClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditValue(session.name);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const commitRename = () => {
    onRename(session.id, editValue);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commitRename();
    if (e.key === "Escape") {
      setEditValue(session.name);
      setEditing(false);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      window.confirm(t.history_deleteConfirm.replace("{name}", session.name))
    ) {
      onDelete(session.id);
    }
  };

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const rawBlob = await resolveAudioBlob(session);
    if (!rawBlob) {
      alert(t.history_noAudio);
      return;
    }
    const wavBlob = await blobToWav(rawBlob, buildWavMeta(session));
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.name}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleEditMetadataClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEditMetadata(session);
  };

  const handleRowClick = () => {
    if (!isRecordingOrAnalyzing) {
      onSelect(session.id);
    }
  };

  const handleQaToggle = () => {
    const newFlag = nextQaFlag(session.qaFlag);
    onUpdateSession(session.id, { qaFlag: newFlag });
  };

  const playDisabled = isRecordingOrAnalyzing && !isPlaying;

  let rowBg: string;
  let rowBorder: string;
  if (isPlaying) {
    rowBg = "rgba(34,227,122,0.09)";
    rowBorder = "1px solid rgba(34,227,122,0.3)";
  } else if (isSelected) {
    rowBg = "rgba(34,227,122,0.05)";
    rowBorder = "1px solid rgba(34,227,122,0.35)";
  } else {
    rowBg = darkMode ? "rgba(18,26,27,0.6)" : "rgba(220,235,235,0.6)";
    rowBorder = darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8";
  }

  const nameColor = isPlaying
    ? "#22E37A"
    : isSelected
      ? "#5EF0A0"
      : darkMode
        ? "#F2F6F7"
        : "#1A2828";
  const metaColor = darkMode ? "#A7B0B2" : "#4A6060";

  // Build compact metadata summary
  const metaSummaryParts: string[] = [];
  if (session.patientPseudonym) metaSummaryParts.push(session.patientPseudonym);
  if (session.stethoscopeLocation)
    metaSummaryParts.push(session.stethoscopeLocation);
  if (session.suspectedDisease) metaSummaryParts.push(session.suspectedDisease);
  if (session.remarks) metaSummaryParts.push(`"${session.remarks}"`);
  const metaSummary =
    metaSummaryParts.length > 0 ? metaSummaryParts.join(" · ") : null;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: row selection is supplementary; primary interactions are via inner buttons
    <div
      className="w-full overflow-hidden flex items-start gap-1.5 px-2.5 py-2 rounded-lg transition-all duration-200 cursor-pointer"
      style={{
        background: rowBg,
        border: rowBorder,
        opacity: playDisabled ? 0.5 : 1,
      }}
      onClick={handleRowClick}
      data-ocid={`history.item.${index}`}
    >
      {/* Name + metadata */}
      <div className="flex flex-col min-w-0 flex-1 gap-0.5 overflow-hidden">
        {editing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={handleKeyDown}
            data-ocid="history.input"
            className="bg-transparent border-b text-xs font-sans outline-none w-full"
            style={{
              color: nameColor,
              borderColor: "#22E37A",
              paddingBottom: 1,
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <button
            type="button"
            onClick={handleNameClick}
            className="text-left text-xs font-sans break-words whitespace-normal max-w-full hover:opacity-80 transition-opacity"
            style={{ color: nameColor }}
            title="Click to rename"
            data-ocid="history.edit_button"
          >
            {session.name}
          </button>
        )}
        <span
          className="text-[10px] font-mono break-words whitespace-normal"
          style={{ color: metaColor }}
        >
          {formatTimestamp(session.timestamp)}
          {" · "}
          {formatDuration(session.duration)}
          {" · "}
          {formatFileSize(session.audioBlob.size)}
        </span>
        {/* Metadata summary */}
        {metaSummary && (
          <span
            className="text-[9px] font-mono break-words whitespace-normal"
            style={{
              color: darkMode ? "rgba(167,176,178,0.5)" : "rgba(74,96,96,0.55)",
            }}
          >
            {metaSummary}
          </span>
        )}
        {/* QA Flag pill */}
        <div className="mt-0.5">
          <QaFlagPill
            qaFlag={session.qaFlag}
            onToggle={handleQaToggle}
            darkMode={darkMode}
            t={t}
          />
        </div>
      </div>

      {/* Action buttons: Edit | Download | Delete */}
      <div className="flex items-center gap-0.5 shrink-0 mt-0.5">
        {/* Edit metadata */}
        <button
          type="button"
          onClick={handleEditMetadataClick}
          data-ocid={`history.edit_button.${index}`}
          aria-label={`Edit metadata for ${session.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 hover:opacity-80"
          style={{ border: "1px solid transparent", color: metaColor }}
        >
          <EditIcon />
        </button>

        {/* Download */}
        <button
          type="button"
          onClick={handleDownloadClick}
          data-ocid={`history.download_button.${index}`}
          aria-label={`Download ${session.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 hover:opacity-80"
          style={{ border: "1px solid transparent", color: metaColor }}
        >
          <DownloadIcon />
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={handleDeleteClick}
          data-ocid={`history.delete_button.${index}`}
          aria-label={`Delete ${session.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 hover:opacity-80"
          style={{ border: "1px solid transparent", color: metaColor }}
        >
          <svg
            viewBox="0 0 12 12"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-label="Delete"
            role="img"
          >
            <title>Delete</title>
            <line x1="2" y1="2" x2="10" y2="10" />
            <line x1="10" y1="2" x2="2" y2="10" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function RecordingHistory({
  sessions,
  onReplay,
  onDelete,
  onRename,
  onUpdateSession,
  onEditMetadata,
  currentlyPlayingId,
  onStop,
  darkMode,
  isRecordingOrAnalyzing,
  selectedSessionId,
  onSelectSession,
  playbackPaused,
  playbackSpeed,
  playbackPosition,
  onPause,
  onResume,
  onRewind,
  onStepBack,
  isPlayingReversed,
  onReversePlay,
  onForwardPlay,
  t,
}: RecordingHistoryProps) {
  const selectedSession =
    sessions.find((s) => s.id === selectedSessionId) ?? null;

  return (
    <div
      className="flex flex-col gap-2 w-full overflow-hidden"
      data-ocid="history.panel"
    >
      {sessions.length === 0 ? (
        <div
          className="text-[11px] text-center py-6 font-mono"
          style={{
            color: darkMode ? "rgba(167,176,178,0.4)" : "rgba(74,96,96,0.4)",
          }}
          data-ocid="history.empty_state"
        >
          {t.history_empty}
        </div>
      ) : (
        <ScrollArea style={{ maxHeight: 280 }}>
          <div className="flex flex-col gap-1.5 pr-1">
            {sessions.map((session, idx) => (
              <SessionRow
                key={session.id}
                session={session}
                index={idx + 1}
                isPlaying={currentlyPlayingId === session.id}
                isSelected={selectedSessionId === session.id}
                isRecordingOrAnalyzing={isRecordingOrAnalyzing}
                onReplay={onReplay}
                onStop={onStop}
                onDelete={onDelete}
                onRename={onRename}
                onSelect={onSelectSession}
                onUpdateSession={onUpdateSession}
                onEditMetadata={onEditMetadata}
                darkMode={darkMode}
                t={t}
              />
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Transport Deck — shown when a session is selected */}
      {selectedSession && (
        <TransportDeck
          session={selectedSession}
          isPlaying={currentlyPlayingId === selectedSessionId}
          isPaused={playbackPaused}
          isReversed={isPlayingReversed}
          playbackSpeed={playbackSpeed}
          playbackPosition={playbackPosition}
          onRestart={onRewind}
          onStepBack={onStepBack}
          onBackwardPlay={() =>
            onReversePlay(selectedSession, playbackPosition)
          }
          onPause={() => {
            if (!currentlyPlayingId) {
              onForwardPlay(selectedSession, 0);
            } else if (!playbackPaused) {
              onPause();
            }
          }}
          onResume={() => {
            if (isPlayingReversed) {
              onReversePlay(selectedSession, playbackPosition);
            } else {
              onResume();
            }
          }}
          onForwardPlay={() => {
            if (!currentlyPlayingId) {
              onForwardPlay(selectedSession, 0);
            } else {
              onForwardPlay(selectedSession, playbackPosition);
            }
            if (playbackPaused) {
              onResume();
            }
          }}
          onStop={onStop}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}
