import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export type QaFlag = { __kind__: "representative" } | { __kind__: "do_not_use" };

export interface RecordingMetadata {
  id: string;
  owner: Principal;
  name: string;
  timestamp: bigint;
  smartphoneModel: string;
  sampleRate: number;
  clippingFlag: boolean;
  micGainSetting: Option<number>;
  meanLoudness: Option<number>;
  snrEstimate: Option<number>;
  duration: number;
  bpm: number;
  patientPseudonym: string;
  patientAge: Option<bigint>;
  patientSex: Option<string>;
  patientWeight: Option<number>;
  stethoscopeLocation: string;
  stethoscopeLocationOther: Option<string>;
  suspectedDisease: string;
  suspectedDiseaseOther: Option<string>;
  position: string;
  breathingState: string;
  qaFlag: Option<QaFlag>;
  audioStorageKey: Option<string>;
}

export interface SaveRecordingInput {
  name: string;
  timestamp: bigint;
  smartphoneModel: string;
  sampleRate: number;
  clippingFlag: boolean;
  micGainSetting: Option<number>;
  meanLoudness: Option<number>;
  snrEstimate: Option<number>;
  duration: number;
  bpm: number;
  patientPseudonym: string;
  patientAge: Option<bigint>;
  patientSex: Option<string>;
  patientWeight: Option<number>;
  stethoscopeLocation: string;
  stethoscopeLocationOther: Option<string>;
  suspectedDisease: string;
  suspectedDiseaseOther: Option<string>;
  position: string;
  breathingState: string;
  audioStorageKey: Option<string>;
}

export interface UpdateMetadataInput {
  patientPseudonym: string;
  patientAge: Option<bigint>;
  patientSex: Option<string>;
  patientWeight: Option<number>;
  stethoscopeLocation: string;
  stethoscopeLocationOther: Option<string>;
  suspectedDisease: string;
  suspectedDiseaseOther: Option<string>;
  position: string;
  breathingState: string;
}

export interface backendInterface {
  _initializeAccessControlWithSecret(secret: string): Promise<void>;
  saveRecording(input: SaveRecordingInput): Promise<string>;
  getRecordings(): Promise<RecordingMetadata[]>;
  updateQaFlag(id: string, flag: Option<QaFlag>): Promise<boolean>;
  renameRecording(id: string, name: string): Promise<boolean>;
  updateRecordingMetadata(id: string, input: UpdateMetadataInput): Promise<boolean>;
  deleteRecording(id: string): Promise<boolean>;
}
