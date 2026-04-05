import { useCallback, useEffect, useRef, useState } from "react";
import { getStorageClient } from "../utils/getStorageClient";

export type RecordingStatus = "idle" | "recording" | "paused";
export type RecordingMode = "record" | "analyze";

export interface RecordingSession {
  id: string;
  name: string;
  timestamp: Date;
  duration: number;
  bpm: number;
  audioBlob: Blob;

  // --- Automated metadata ---
  smartphoneModel: string;
  micGainSetting: number | null;
  sampleRate: number;
  clippingFlag: boolean;
  meanLoudness: number | null;
  snrEstimate: number | null;

  // --- User-entered metadata ---
  patientPseudonym: string;
  patientAge: number | null;
  patientSex: string | null;
  patientWeight: number | null;
  stethoscopeLocation: string;
  stethoscopeLocationOther: string | null;
  suspectedDisease: string;
  suspectedDiseaseOther: string | null;
  position: string;
  breathingState: string;
  qaFlag: "representative" | "do_not_use" | null;
  remarks: string | null;

  // --- Backend sync ---
  backendId: string | null;
  audioStorageKey: string | null;
}

export interface UseAudioCaptureOptions {
  onSessionCreated?: (session: RecordingSession) => void;
}

interface UseAudioCaptureReturn {
  status: RecordingStatus;
  mode: RecordingMode;
  setMode: (mode: RecordingMode) => void;
  bpm: number;
  analyser: AnalyserNode | null;
  error: string | null;
  history: RecordingSession[];
  currentlyPlayingId: string | null;
  recordingElapsed: number;
  // Playback transport
  selectedSessionId: string | null;
  playbackPaused: boolean;
  playbackSpeed: number;
  playbackPosition: number;
  playbackDuration: number;
  selectSession: (id: string | null) => void;
  pausePlayback: () => void;
  resumePlayback: () => void;
  setPlaybackSpeed: (speed: number) => void;
  rewindPlayback: () => void;
  stepBackPlayback: () => Promise<void>;
  // Core
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  stopRecording: () => void;
  isPlayingReversed: boolean;
  reversePlaySession: (
    session: RecordingSession,
    fromPosition?: number,
  ) => void;
  replaySession: (session: RecordingSession) => void;
  forwardPlaySession: (
    session: RecordingSession,
    fromPosition?: number,
  ) => void;
  stopPlayback: () => void;
  renameSession: (id: string, name: string) => void;
  deleteSession: (id: string) => void;
  updateSession: (id: string, updates: Partial<RecordingSession>) => void;
  setHistory: React.Dispatch<React.SetStateAction<RecordingSession[]>>;
}

import type React from "react";

/** Parse navigator.userAgent into a short human-readable model string. */
function parseSmartphoneModel(): string {
  const ua = navigator.userAgent;
  // iPhone
  const iphoneMatch = ua.match(/iPhone OS ([\d_]+)/);
  if (iphoneMatch) return `iPhone (iOS ${iphoneMatch[1].replace(/_/g, ".")})`;
  // iPad
  const ipadMatch = ua.match(/iPad.*OS ([\d_]+)/);
  if (ipadMatch) return `iPad (iPadOS ${ipadMatch[1].replace(/_/g, ".")})`;
  // Android with model
  const androidMatch = ua.match(/Android [\d.]+;\s*([^;)]+)/);
  if (androidMatch) return androidMatch[1].trim();
  // Generic desktop/fallback
  if (ua.includes("Windows")) return "Windows PC";
  if (ua.includes("Macintosh")) return "Mac";
  if (ua.includes("Linux")) return "Linux";
  return ua.slice(0, 60);
}

/** Compute mean RMS loudness and SNR estimate from an AudioBuffer. */
async function computeAudioSummary(
  blob: Blob,
  originalSampleRate: number,
): Promise<{ meanLoudness: number | null; snrEstimate: number | null }> {
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const offlineCtx = new OfflineAudioContext(1, 1, originalSampleRate);
    let audioBuffer: AudioBuffer;
    try {
      audioBuffer = await offlineCtx.decodeAudioData(arrayBuffer);
    } catch {
      return { meanLoudness: null, snrEstimate: null };
    }

    const channelData = audioBuffer.getChannelData(0);
    const len = channelData.length;
    if (len === 0) return { meanLoudness: null, snrEstimate: null };

    // Mean RMS
    let sumSq = 0;
    for (let i = 0; i < len; i++) {
      sumSq += channelData[i] * channelData[i];
    }
    const rms = Math.sqrt(sumSq / len);
    const meanLoudness = rms > 0 ? 20 * Math.log10(rms) : null;

    // SNR estimate: split into 100ms chunks
    const chunkSize = Math.round(audioBuffer.sampleRate * 0.1);
    const chunkRms: number[] = [];
    for (let start = 0; start < len; start += chunkSize) {
      const end = Math.min(start + chunkSize, len);
      let cs = 0;
      for (let i = start; i < end; i++) cs += channelData[i] * channelData[i];
      chunkRms.push(Math.sqrt(cs / (end - start)));
    }
    if (chunkRms.length < 10) return { meanLoudness, snrEstimate: null };
    const sorted = [...chunkRms].sort((a, b) => a - b);
    const noiseIdx = Math.max(1, Math.floor(sorted.length * 0.05));
    const signalIdx = Math.floor(sorted.length * 0.9);
    const noiseRms =
      sorted.slice(0, noiseIdx).reduce((a, b) => a + b, 0) / noiseIdx;
    const signalRms =
      sorted.slice(signalIdx).reduce((a, b) => a + b, 0) /
      (sorted.length - signalIdx);
    const snrEstimate =
      noiseRms > 0 && signalRms > 0
        ? 20 * Math.log10(signalRms / noiseRms)
        : null;

    return { meanLoudness, snrEstimate };
  } catch {
    return { meanLoudness: null, snrEstimate: null };
  }
}

/** Fetch audio blob from blob-storage when local blob is empty */
async function fetchAudioBlob(session: RecordingSession): Promise<Blob> {
  if (!session.audioStorageKey) throw new Error("No storage key");
  const storageClient = await getStorageClient();
  const url = await storageClient.getDirectURL(session.audioStorageKey);
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Failed to fetch audio: ${response.status}`);
  return await response.blob();
}

export function useAudioCapture(
  options: UseAudioCaptureOptions = {},
): UseAudioCaptureReturn {
  const { onSessionCreated } = options;
  const onSessionCreatedRef = useRef(onSessionCreated);
  useEffect(() => {
    onSessionCreatedRef.current = onSessionCreated;
  }, [onSessionCreated]);

  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [mode, setModeState] = useState<RecordingMode>("record");
  const [bpm, setBpm] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<RecordingSession[]>([]);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(
    null,
  );
  const [recordingElapsed, setRecordingElapsed] = useState<number>(0);

  // Transport state
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null,
  );
  const [playbackPaused, setPlaybackPaused] = useState(false);
  const [playbackSpeed, setPlaybackSpeedState] = useState<number>(1);
  const [playbackPosition, setPlaybackPosition] = useState<number>(0);
  const [playbackDuration, setPlaybackDuration] = useState<number>(0);
  const [isPlayingReversed, setIsPlayingReversed] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingStartRef = useRef<number>(0);
  const bpmWindowRef = useRef<number[]>([]);
  const lastPeakTimeRef = useRef<number>(0);
  const currentBpmRef = useRef<number>(0);
  const bpmUpdateTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const envelopeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const historyRef = useRef<RecordingSession[]>([]);
  const playbackBufferRef = useRef<AudioBuffer | null>(null);
  const playbackBufferSessionIdRef = useRef<string | null>(null);
  const playbackStartTimeRef = useRef<number>(0);
  const playbackSpeedRef = useRef<number>(1);
  const playbackPositionRafRef = useRef<number | null>(null);
  const playbackPausedRef = useRef<boolean>(false);
  const playbackPausedAtRef = useRef<number>(0);
  const isReversedRef = useRef<boolean>(false);
  const reverseStartPositionRef = useRef<number>(0);
  const reverseCtxStartTimeRef = useRef<number>(0);
  // Clipping detection
  const clippingDetectedRef = useRef<boolean>(false);
  // Keep a ref to current playbackPosition for use in stepBack callbacks
  const playbackPositionRef = useRef<number>(0);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  useEffect(() => {
    playbackPausedRef.current = playbackPaused;
  }, [playbackPaused]);

  useEffect(() => {
    playbackPositionRef.current = playbackPosition;
  }, [playbackPosition]);

  const setMode = useCallback(
    (newMode: RecordingMode) => {
      if (status === "idle") {
        setModeState(newMode);
      }
    },
    [status],
  );

  const selectSession = useCallback((id: string | null) => {
    setSelectedSessionId(id);
  }, []);

  const detectBpm = useCallback((dataArray: Uint8Array) => {
    const now = performance.now();
    const bufferLength = dataArray.length;

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      const v = (dataArray[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / bufferLength);

    const alpha = 0.1;
    envelopeRef.current = alpha * rms + (1 - alpha) * envelopeRef.current;

    const threshold = Math.max(0.015, envelopeRef.current * 1.4);

    if (rms > threshold && now - lastPeakTimeRef.current > 300) {
      lastPeakTimeRef.current = now;
      bpmWindowRef.current.push(now);
      const cutoff = now - 10000;
      bpmWindowRef.current = bpmWindowRef.current.filter((t) => t > cutoff);

      if (bpmWindowRef.current.length >= 2) {
        const peaks = bpmWindowRef.current;
        const intervals: number[] = [];
        for (let i = 1; i < peaks.length; i++) {
          intervals.push(peaks[i] - peaks[i - 1]);
        }
        const avgInterval =
          intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const rawBpm = 60000 / avgInterval;
        const clamped = Math.min(220, Math.max(30, rawBpm));
        currentBpmRef.current = clamped;
      }
    }
  }, []);

  useEffect(() => {
    if (status === "recording") {
      bpmUpdateTimerRef.current = setInterval(() => {
        setBpm(Math.round(currentBpmRef.current));
      }, 500);
    } else {
      if (bpmUpdateTimerRef.current) {
        clearInterval(bpmUpdateTimerRef.current);
        bpmUpdateTimerRef.current = null;
      }
    }
    return () => {
      if (bpmUpdateTimerRef.current) {
        clearInterval(bpmUpdateTimerRef.current);
      }
    };
  }, [status]);

  useEffect(() => {
    if (status === "recording") {
      elapsedTimerRef.current = setInterval(() => {
        setRecordingElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
        elapsedTimerRef.current = null;
      }
      if (status === "idle") {
        setRecordingElapsed(0);
      }
    }
    return () => {
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
      }
    };
  }, [status]);

  const startBpmLoop = useCallback(
    (node: AnalyserNode) => {
      const buf = new Uint8Array(node.fftSize);
      const floatBuf = new Float32Array(node.fftSize);
      const loop = () => {
        node.getByteTimeDomainData(buf);
        detectBpm(buf);
        // Clipping detection: check float data
        if (status === "recording" || analyserRef.current === node) {
          node.getFloatTimeDomainData(floatBuf);
          for (let i = 0; i < floatBuf.length; i++) {
            if (Math.abs(floatBuf[i]) > 0.98) {
              clippingDetectedRef.current = true;
              break;
            }
          }
        }
        animFrameRef.current = requestAnimationFrame(loop);
      };
      animFrameRef.current = requestAnimationFrame(loop);
    },
    [detectBpm, status],
  );

  const stopBpmLoop = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const stopPositionLoop = useCallback(() => {
    if (playbackPositionRafRef.current !== null) {
      cancelAnimationFrame(playbackPositionRafRef.current);
      playbackPositionRafRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    stopPositionLoop();
    if (playbackSourceRef.current) {
      try {
        playbackSourceRef.current.stop();
      } catch {
        // already stopped
      }
      playbackSourceRef.current.onended = null;
      playbackSourceRef.current = null;
    }
    if (playbackCtxRef.current) {
      playbackCtxRef.current.close().catch(() => {});
      playbackCtxRef.current = null;
    }
    analyserRef.current = null;
    setAnalyser(null);
    setCurrentlyPlayingId(null);
    setPlaybackPaused(false);
    setPlaybackPosition(0);
    setPlaybackDuration(0);
    setIsPlayingReversed(false);
    isReversedRef.current = false;
    playbackPausedAtRef.current = 0;
  }, [stopPositionLoop]);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setRecordingElapsed(0);
      clippingDetectedRef.current = false;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      streamRef.current = stream;

      const ctx = new AudioContext();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);

      const node = ctx.createAnalyser();
      node.fftSize = 8192;
      node.smoothingTimeConstant = 0.8;

      source.connect(node);
      analyserRef.current = node;
      setAnalyser(node);

      if (mode === "record") {
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.start(100);
      }

      recordingStartRef.current = Date.now();

      bpmWindowRef.current = [];
      envelopeRef.current = 0;
      lastPeakTimeRef.current = 0;
      currentBpmRef.current = 0;
      setBpm(0);

      setStatus("recording");
      startBpmLoop(node);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Microphone access denied. Please allow microphone permissions and try again."
          : "Could not access microphone. Please check your device and permissions.";
      setError(msg);
    }
  }, [startBpmLoop, mode]);

  const pauseRecording = useCallback(() => {
    if (mode === "record") {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.pause();
        stopBpmLoop();
        setStatus("paused");
      } else if (mediaRecorderRef.current?.state === "paused") {
        mediaRecorderRef.current.resume();
        if (analyserRef.current) startBpmLoop(analyserRef.current);
        setStatus("recording");
      }
    } else {
      if (status === "recording") {
        stopBpmLoop();
        setStatus("paused");
      } else if (status === "paused") {
        if (analyserRef.current) startBpmLoop(analyserRef.current);
        setStatus("recording");
      }
    }
  }, [stopBpmLoop, startBpmLoop, mode, status]);

  const stopRecording = useCallback(() => {
    stopBpmLoop();
    const duration = Math.round(
      (Date.now() - recordingStartRef.current) / 1000,
    );
    const finalBpm =
      currentBpmRef.current > 0 ? Math.round(currentBpmRef.current) : bpm;

    // Collect automated metadata
    const smartphoneModel = parseSmartphoneModel();
    const micGainSetting: number | null =
      ((
        streamRef.current?.getAudioTracks()[0]?.getSettings() as Record<
          string,
          unknown
        >
      )?.gain as number) ?? null;
    const sampleRate = audioContextRef.current?.sampleRate ?? 44100;
    const clippingFlag = clippingDetectedRef.current;

    if (mode === "record") {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const sessionIndex = historyRef.current.length + 1;

          // Compute optional audio summary async
          const { meanLoudness, snrEstimate } = await computeAudioSummary(
            blob,
            sampleRate,
          );

          const session: RecordingSession = {
            id: crypto.randomUUID(),
            name: `Recording ${sessionIndex}`,
            timestamp: new Date(),
            duration,
            bpm: finalBpm,
            audioBlob: blob,
            // Automated
            smartphoneModel,
            micGainSetting,
            sampleRate,
            clippingFlag,
            meanLoudness,
            snrEstimate,
            // User-entered defaults
            patientPseudonym: "",
            patientAge: null,
            patientSex: null,
            patientWeight: null,
            stethoscopeLocation: "Aortic",
            stethoscopeLocationOther: null,
            suspectedDisease: "Normal sinus rhythm",
            suspectedDiseaseOther: null,
            position: "Supine",
            breathingState: "Normal",
            qaFlag: null,
            remarks: null,
            backendId: null,
            audioStorageKey: null,
          };
          setHistory((prev) => [session, ...prev].slice(0, 20));
          onSessionCreatedRef.current?.(session);
        };
        mediaRecorderRef.current.stop();
      }
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setAnalyser(null);
    setBpm(0);
    setStatus("idle");
  }, [stopBpmLoop, bpm, mode]);

  const startPositionLoop = useCallback(
    (ctx: AudioContext, duration: number, startedAt: number) => {
      const loop = () => {
        if (playbackPausedRef.current) {
          playbackPositionRafRef.current = requestAnimationFrame(loop);
          return;
        }

        if (isReversedRef.current) {
          const elapsed = ctx.currentTime - reverseCtxStartTimeRef.current;
          const pos =
            reverseStartPositionRef.current -
            elapsed * playbackSpeedRef.current;
          const clamped = Math.max(0, pos);
          setPlaybackPosition(clamped);
          if (pos > 0) {
            playbackPositionRafRef.current = requestAnimationFrame(loop);
          }
        } else {
          const elapsed = ctx.currentTime - startedAt;
          const clamped = Math.min(
            elapsed * playbackSpeedRef.current,
            duration,
          );
          setPlaybackPosition(Math.max(0, clamped));
          if (elapsed * playbackSpeedRef.current < duration) {
            playbackPositionRafRef.current = requestAnimationFrame(loop);
          }
        }
      };
      playbackPositionRafRef.current = requestAnimationFrame(loop);
    },
    [],
  );

  const reversePlaySession = useCallback(
    async (session: RecordingSession, fromPosition = 0) => {
      if (status === "recording" || status === "paused") return;

      stopPlayback();

      try {
        // Fetch audio from storage if local blob is empty
        let activeSession = session;
        if (!session.audioBlob || session.audioBlob.size === 0) {
          if (session.audioStorageKey) {
            try {
              const fetchedBlob = await fetchAudioBlob(session);
              activeSession = { ...session, audioBlob: fetchedBlob };
              setHistory((prev) =>
                prev.map((s) =>
                  s.id === session.id ? { ...s, audioBlob: fetchedBlob } : s,
                ),
              );
            } catch {
              /* ignore - will fail at decodeAudioData below */
            }
          }
        }

        const ctx = new AudioContext();
        playbackCtxRef.current = ctx;

        let audioBuffer = playbackBufferRef.current;
        if (
          !audioBuffer ||
          playbackBufferSessionIdRef.current !== activeSession.id
        ) {
          const arrayBuffer = await activeSession.audioBlob.arrayBuffer();
          audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          playbackBufferRef.current = audioBuffer;
          playbackBufferSessionIdRef.current = activeSession.id;
        } else {
          playbackBufferRef.current = audioBuffer;
        }

        const sRate = audioBuffer.sampleRate;
        const startSec = Math.max(
          0,
          Math.min(fromPosition, audioBuffer.duration),
        );
        const startSample = Math.round(startSec * sRate);
        const segmentLength = startSample;

        if (segmentLength <= 0) return;

        const reversedBuffer = ctx.createBuffer(
          audioBuffer.numberOfChannels,
          segmentLength,
          sRate,
        );
        for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
          const src = audioBuffer.getChannelData(ch);
          const dst = reversedBuffer.getChannelData(ch);
          for (let i = 0; i < segmentLength; i++) {
            dst[i] = src[startSample - 1 - i];
          }
        }

        const source = ctx.createBufferSource();
        source.buffer = reversedBuffer;
        source.playbackRate.value = playbackSpeedRef.current;
        playbackSourceRef.current = source;

        const playbackAnalyser = ctx.createAnalyser();
        playbackAnalyser.fftSize = 8192;
        playbackAnalyser.smoothingTimeConstant = 0.8;

        source.connect(playbackAnalyser);
        playbackAnalyser.connect(ctx.destination);

        analyserRef.current = playbackAnalyser;
        setAnalyser(playbackAnalyser);
        setCurrentlyPlayingId(session.id);
        setSelectedSessionId(session.id);
        setPlaybackDuration(audioBuffer.duration);
        setPlaybackPosition(startSec);
        setPlaybackPaused(false);
        setIsPlayingReversed(true);
        isReversedRef.current = true;
        playbackPausedAtRef.current = 0;

        reverseStartPositionRef.current = startSec;
        reverseCtxStartTimeRef.current = ctx.currentTime;
        playbackStartTimeRef.current = ctx.currentTime;

        const segmentDuration = segmentLength / sRate;

        source.onended = () => {
          stopPositionLoop();
          playbackSourceRef.current = null;
          ctx.close().catch(() => {});
          playbackCtxRef.current = null;
          analyserRef.current = null;
          setAnalyser(null);
          setCurrentlyPlayingId(null);
          setPlaybackPaused(false);
          setIsPlayingReversed(false);
          isReversedRef.current = false;
          setPlaybackPosition(0);
        };

        source.start();
        startPositionLoop(ctx, segmentDuration, ctx.currentTime);
      } catch {
        /* ignore */
      }
    },
    [stopPlayback, status, startPositionLoop, stopPositionLoop],
  );

  const replaySession = useCallback(
    async (session: RecordingSession) => {
      if (status === "recording" || status === "paused") return;

      stopPlayback();

      // Fetch audio from storage if local blob is empty
      let activeSession = session;
      if (!session.audioBlob || session.audioBlob.size === 0) {
        if (session.audioStorageKey) {
          try {
            const fetchedBlob = await fetchAudioBlob(session);
            activeSession = { ...session, audioBlob: fetchedBlob };
            setHistory((prev) =>
              prev.map((s) =>
                s.id === session.id ? { ...s, audioBlob: fetchedBlob } : s,
              ),
            );
          } catch {
            /* ignore */
          }
        }
      }

      try {
        const ctx = new AudioContext();
        playbackCtxRef.current = ctx;

        const arrayBuffer = await activeSession.audioBlob.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        playbackBufferRef.current = audioBuffer;
        playbackBufferSessionIdRef.current = activeSession.id;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = playbackSpeedRef.current;
        playbackSourceRef.current = source;

        const playbackAnalyser = ctx.createAnalyser();
        playbackAnalyser.fftSize = 8192;
        playbackAnalyser.smoothingTimeConstant = 0.8;

        source.connect(playbackAnalyser);
        playbackAnalyser.connect(ctx.destination);

        analyserRef.current = playbackAnalyser;
        setAnalyser(playbackAnalyser);
        setCurrentlyPlayingId(session.id);
        setSelectedSessionId(session.id);
        setPlaybackDuration(audioBuffer.duration);
        setPlaybackPosition(0);
        setPlaybackPaused(false);
        setIsPlayingReversed(false);
        isReversedRef.current = false;
        playbackPausedAtRef.current = 0;

        const startedAt = ctx.currentTime;
        playbackStartTimeRef.current = startedAt;

        source.onended = () => {
          stopPositionLoop();
          playbackSourceRef.current = null;
          ctx.close().catch(() => {});
          playbackCtxRef.current = null;
          analyserRef.current = null;
          setAnalyser(null);
          setCurrentlyPlayingId(null);
          setPlaybackPaused(false);
          setIsPlayingReversed(false);
          isReversedRef.current = false;
          setPlaybackPosition(0);
        };

        source.start();
        startPositionLoop(ctx, audioBuffer.duration, startedAt);
      } catch {
        if (activeSession.audioBlob && activeSession.audioBlob.size > 0) {
          const url = URL.createObjectURL(activeSession.audioBlob);
          const audio = new Audio(url);
          setCurrentlyPlayingId(session.id);
          setSelectedSessionId(session.id);
          audio.onended = () => {
            URL.revokeObjectURL(url);
            setCurrentlyPlayingId(null);
            setPlaybackPosition(0);
          };
          audio.play().catch(() => {
            URL.revokeObjectURL(url);
            setCurrentlyPlayingId(null);
          });
        }
      }
    },
    [stopPlayback, status, startPositionLoop, stopPositionLoop],
  );

  const forwardPlaySession = useCallback(
    async (session: RecordingSession, fromPosition = 0) => {
      if (status === "recording" || status === "paused") return;

      stopPlayback();
      await new Promise((resolve) => setTimeout(resolve, 50));

      try {
        // Fetch audio from storage if local blob is empty
        let activeSession = session;
        if (!session.audioBlob || session.audioBlob.size === 0) {
          if (session.audioStorageKey) {
            try {
              const fetchedBlob = await fetchAudioBlob(session);
              activeSession = { ...session, audioBlob: fetchedBlob };
              setHistory((prev) =>
                prev.map((s) =>
                  s.id === session.id ? { ...s, audioBlob: fetchedBlob } : s,
                ),
              );
            } catch {
              /* ignore */
            }
          }
        }

        const ctx = new AudioContext();
        playbackCtxRef.current = ctx;

        let audioBuffer = playbackBufferRef.current;
        if (
          !audioBuffer ||
          playbackBufferSessionIdRef.current !== activeSession.id
        ) {
          const arrayBuffer = await activeSession.audioBlob.arrayBuffer();
          audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          playbackBufferRef.current = audioBuffer;
          playbackBufferSessionIdRef.current = activeSession.id;
        }

        const startSec = Math.max(
          0,
          Math.min(fromPosition, audioBuffer.duration),
        );
        const remaining = audioBuffer.duration - startSec;
        if (remaining <= 0) return;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = playbackSpeedRef.current;
        playbackSourceRef.current = source;

        const playbackAnalyser = ctx.createAnalyser();
        playbackAnalyser.fftSize = 8192;
        playbackAnalyser.smoothingTimeConstant = 0.8;

        source.connect(playbackAnalyser);
        playbackAnalyser.connect(ctx.destination);

        analyserRef.current = playbackAnalyser;
        setAnalyser(playbackAnalyser);
        setCurrentlyPlayingId(session.id);
        setSelectedSessionId(session.id);
        setPlaybackDuration(audioBuffer.duration);
        setPlaybackPosition(startSec);
        setPlaybackPaused(false);
        setIsPlayingReversed(false);
        isReversedRef.current = false;
        playbackPausedAtRef.current = 0;

        const startedAt = ctx.currentTime - startSec / playbackSpeedRef.current;
        playbackStartTimeRef.current = startedAt;

        source.onended = () => {
          stopPositionLoop();
          playbackSourceRef.current = null;
          ctx.close().catch(() => {});
          playbackCtxRef.current = null;
          analyserRef.current = null;
          setAnalyser(null);
          setCurrentlyPlayingId(null);
          setPlaybackPaused(false);
          setIsPlayingReversed(false);
          isReversedRef.current = false;
          setPlaybackPosition(0);
        };

        source.start(0, startSec);
        startPositionLoop(ctx, audioBuffer.duration, startedAt);
      } catch {
        /* ignore */
      }
    },
    [stopPlayback, status, startPositionLoop, stopPositionLoop],
  );

  const pausePlayback = useCallback(() => {
    if (playbackCtxRef.current && !playbackPausedRef.current) {
      playbackCtxRef.current.suspend().catch(() => {});
      playbackPausedAtRef.current =
        playbackCtxRef.current.currentTime - playbackStartTimeRef.current;
      setPlaybackPaused(true);
    }
  }, []);

  const resumePlayback = useCallback(() => {
    if (playbackCtxRef.current && playbackPausedRef.current) {
      playbackCtxRef.current.resume().catch(() => {});
      const pausedDuration =
        playbackCtxRef.current.currentTime -
        (playbackStartTimeRef.current + playbackPausedAtRef.current);
      playbackStartTimeRef.current += pausedDuration;
      if (isReversedRef.current) {
        reverseCtxStartTimeRef.current += pausedDuration;
      }
      setPlaybackPaused(false);
    }
  }, []);

  const setPlaybackSpeed = useCallback((speed: number) => {
    setPlaybackSpeedState(speed);
    playbackSpeedRef.current = speed;
    if (playbackSourceRef.current) {
      playbackSourceRef.current.playbackRate.value = speed;
    }
  }, []);

  const rewindPlayback = useCallback(async () => {
    if (!playbackBufferRef.current || !selectedSessionId) return;

    const session = historyRef.current.find((s) => s.id === selectedSessionId);
    if (!session) return;

    stopPlayback();
    await new Promise((resolve) => setTimeout(resolve, 50));

    try {
      const ctx = new AudioContext();
      playbackCtxRef.current = ctx;

      const audioBuffer = playbackBufferRef.current;
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = playbackSpeedRef.current;
      playbackSourceRef.current = source;

      const playbackAnalyser = ctx.createAnalyser();
      playbackAnalyser.fftSize = 8192;
      playbackAnalyser.smoothingTimeConstant = 0.8;

      source.connect(playbackAnalyser);
      playbackAnalyser.connect(ctx.destination);

      analyserRef.current = playbackAnalyser;
      setAnalyser(playbackAnalyser);
      setCurrentlyPlayingId(session.id);
      setPlaybackDuration(audioBuffer.duration);
      setPlaybackPosition(0);
      setPlaybackPaused(false);
      setIsPlayingReversed(false);
      isReversedRef.current = false;
      playbackPausedAtRef.current = 0;

      const startedAt = ctx.currentTime;
      playbackStartTimeRef.current = startedAt;

      source.onended = () => {
        stopPositionLoop();
        playbackSourceRef.current = null;
        ctx.close().catch(() => {});
        playbackCtxRef.current = null;
        analyserRef.current = null;
        setAnalyser(null);
        setCurrentlyPlayingId(null);
        setPlaybackPaused(false);
        setIsPlayingReversed(false);
        isReversedRef.current = false;
        setPlaybackPosition(0);
      };

      source.start();
      startPositionLoop(ctx, audioBuffer.duration, startedAt);
    } catch {
      /* ignore */
    }
  }, [selectedSessionId, stopPlayback, startPositionLoop, stopPositionLoop]);

  const stepBackPlayback = useCallback(async () => {
    if (!selectedSessionId) return;
    const session = historyRef.current.find((s) => s.id === selectedSessionId);
    if (!session) return;
    const currentPos = playbackPositionRef.current;
    if (isReversedRef.current) {
      // Playing backwards: step further back means starting the reverse from 1s later
      await reversePlaySession(
        session,
        Math.min(session.duration, currentPos + 1),
      );
    } else {
      // Playing forward (or paused): seek 1s earlier in the forward direction
      await forwardPlaySession(session, Math.max(0, currentPos - 1));
    }
  }, [selectedSessionId, forwardPlaySession, reversePlaySession]);

  const renameSession = useCallback((id: string, name: string) => {
    setHistory((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, name: name.trim() || s.name } : s,
      ),
    );
  }, []);

  const deleteSession = useCallback(
    (id: string) => {
      if (currentlyPlayingId === id) {
        stopPlayback();
      }
      if (selectedSessionId === id) {
        setSelectedSessionId(null);
      }
      setHistory((prev) => prev.filter((s) => s.id !== id));
    },
    [currentlyPlayingId, selectedSessionId, stopPlayback],
  );

  const updateSession = useCallback(
    (id: string, updates: Partial<RecordingSession>) => {
      setHistory((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      );
    },
    [],
  );

  useEffect(() => {
    return () => {
      stopBpmLoop();
      stopPositionLoop();
      if (bpmUpdateTimerRef.current) clearInterval(bpmUpdateTimerRef.current);
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
      if (audioContextRef.current) audioContextRef.current.close();
      if (playbackSourceRef.current) {
        try {
          playbackSourceRef.current.stop();
        } catch {
          /* ok */
        }
      }
      if (playbackCtxRef.current) {
        playbackCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopBpmLoop, stopPositionLoop]);

  return {
    status,
    mode,
    setMode,
    bpm,
    analyser,
    error,
    history,
    currentlyPlayingId,
    recordingElapsed,
    selectedSessionId,
    playbackPaused,
    playbackSpeed,
    playbackPosition,
    playbackDuration,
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
    setHistory,
  };
}
