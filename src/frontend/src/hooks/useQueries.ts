import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Option,
  QaFlag,
  backendInterface as RealBackend,
} from "../backend.d";
import { getStorageClient } from "../utils/getStorageClient";
import { useActor } from "./useActor";
import type { RecordingSession } from "./useAudioCapture";
import { useInternetIdentity } from "./useInternetIdentity";

// Helper to convert JS null to Motoko Option
function toOption<T>(value: T | null | undefined): Option<T> {
  if (value == null) return { __kind__: "None" };
  return { __kind__: "Some", value };
}

function toQaFlagOption(flag: RecordingSession["qaFlag"]): Option<QaFlag> {
  if (flag === null) return { __kind__: "None" };
  return {
    __kind__: "Some",
    value: { __kind__: flag as "representative" | "do_not_use" },
  };
}

/** Cast the actor to the real backend interface (backend.ts stub is empty). */
function useRealActor(): RealBackend | null {
  const { actor } = useActor();
  return actor as unknown as RealBackend | null;
}

/** Save a new recording to the backend after metadata is finalized. */
export function useSaveRecording() {
  const actor = useRealActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (session: RecordingSession) => {
      if (!actor) throw new Error("Not connected");

      // Upload audio to blob-storage before saving metadata
      let audioKey: string | null = null;
      if (session.audioBlob && session.audioBlob.size > 0) {
        try {
          const storageClient = await getStorageClient();
          const bytes = new Uint8Array(await session.audioBlob.arrayBuffer());
          const { hash } = await storageClient.putFile(bytes);
          audioKey = hash;
        } catch {
          // Continue without audio key — recording metadata still saves
        }
      }

      const id = await actor.saveRecording({
        name: session.name,
        timestamp: BigInt(session.timestamp.getTime()),
        smartphoneModel: session.smartphoneModel,
        sampleRate: session.sampleRate,
        clippingFlag: session.clippingFlag,
        micGainSetting: toOption(session.micGainSetting),
        meanLoudness: toOption(session.meanLoudness),
        snrEstimate: toOption(session.snrEstimate),
        duration: session.duration,
        bpm: session.bpm,
        patientPseudonym: session.patientPseudonym,
        patientAge: toOption(
          session.patientAge != null ? BigInt(session.patientAge) : null,
        ),
        patientSex: toOption(session.patientSex),
        patientWeight: toOption(session.patientWeight),
        stethoscopeLocation: session.stethoscopeLocation,
        stethoscopeLocationOther: toOption(session.stethoscopeLocationOther),
        suspectedDisease: session.suspectedDisease,
        suspectedDiseaseOther: toOption(session.suspectedDiseaseOther),
        position: session.position,
        breathingState: session.breathingState,
        audioStorageKey: toOption<string>(audioKey),
      });
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
  });
}

/** Fetch all recordings from backend (loads into local history on mount). */
export function useGetRecordings() {
  const actor = useRealActor();
  const { actor: rawActor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery({
    queryKey: ["recordings", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecordings();
    },
    enabled: !!rawActor && !isFetching && !!identity,
  });
}

/** Update QA flag for a recording in the backend. */
export function useUpdateQaFlag() {
  const actor = useRealActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      flag,
    }: {
      id: string;
      flag: RecordingSession["qaFlag"];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateQaFlag(id, toQaFlagOption(flag));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
  });
}

/** Rename a recording in the backend. */
export function useRenameRecording() {
  const actor = useRealActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.renameRecording(id, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
  });
}

/** Update metadata for a recording in the backend. */
export function useUpdateRecordingMetadata() {
  const actor = useRealActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      session,
    }: {
      id: string;
      session: RecordingSession;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateRecordingMetadata(id, {
        patientPseudonym: session.patientPseudonym,
        patientAge: toOption(
          session.patientAge != null ? BigInt(session.patientAge) : null,
        ),
        patientSex: toOption(session.patientSex),
        patientWeight: toOption(session.patientWeight),
        stethoscopeLocation: session.stethoscopeLocation,
        stethoscopeLocationOther: toOption(session.stethoscopeLocationOther),
        suspectedDisease: session.suspectedDisease,
        suspectedDiseaseOther: toOption(session.suspectedDiseaseOther),
        position: session.position,
        breathingState: session.breathingState,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
  });
}

/** Delete a recording in the backend. */
export function useDeleteRecording() {
  const actor = useRealActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteRecording(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
  });
}
