import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

actor {

  // ── Types ────────────────────────────────────────────────────────────

  public type QaFlag = { #representative; #do_not_use };

  public type RecordingMetadata = {
    id                       : Text;
    owner                    : Principal;
    name                     : Text;
    timestamp                : Int;
    smartphoneModel          : Text;
    sampleRate               : Float;
    clippingFlag             : Bool;
    micGainSetting           : ?Float;
    meanLoudness             : ?Float;
    snrEstimate              : ?Float;
    duration                 : Float;
    bpm                      : Float;
    patientPseudonym         : Text;
    patientAge               : ?Nat;
    patientSex               : ?Text;
    patientWeight            : ?Float;
    stethoscopeLocation      : Text;
    stethoscopeLocationOther : ?Text;
    suspectedDisease         : Text;
    suspectedDiseaseOther    : ?Text;
    position                 : Text;
    breathingState           : Text;
    qaFlag                   : ?QaFlag;
    audioStorageKey          : ?Text;
  };

  public type SaveRecordingInput = {
    name                     : Text;
    timestamp                : Int;
    smartphoneModel          : Text;
    sampleRate               : Float;
    clippingFlag             : Bool;
    micGainSetting           : ?Float;
    meanLoudness             : ?Float;
    snrEstimate              : ?Float;
    duration                 : Float;
    bpm                      : Float;
    patientPseudonym         : Text;
    patientAge               : ?Nat;
    patientSex               : ?Text;
    patientWeight            : ?Float;
    stethoscopeLocation      : Text;
    stethoscopeLocationOther : ?Text;
    suspectedDisease         : Text;
    suspectedDiseaseOther    : ?Text;
    position                 : Text;
    breathingState           : Text;
    audioStorageKey          : ?Text;
  };

  public type UpdateMetadataInput = {
    patientPseudonym         : Text;
    patientAge               : ?Nat;
    patientSex               : ?Text;
    patientWeight            : ?Float;
    stethoscopeLocation      : Text;
    stethoscopeLocationOther : ?Text;
    suspectedDisease         : Text;
    suspectedDiseaseOther    : ?Text;
    position                 : Text;
    breathingState           : Text;
  };

  // ── Storage ──────────────────────────────────────────────────────────

  var _nextId : Nat = 0;
  let _recordings = Map.empty<Text, RecordingMetadata>();

  // helper: remove old entry, add updated one
  func _put(id : Text, rec : RecordingMetadata) {
    _recordings.remove(id);
    _recordings.add(id, rec);
  };

  // ── Public API ─────────────────────────────────────────────────────

  public shared ({ caller }) func saveRecording(input : SaveRecordingInput) : async Text {
    _nextId += 1;
    let id = _nextId.toText();
    let rec : RecordingMetadata = {
      id;
      owner                    = caller;
      name                     = input.name;
      timestamp                = input.timestamp;
      smartphoneModel          = input.smartphoneModel;
      sampleRate               = input.sampleRate;
      clippingFlag             = input.clippingFlag;
      micGainSetting           = input.micGainSetting;
      meanLoudness             = input.meanLoudness;
      snrEstimate              = input.snrEstimate;
      duration                 = input.duration;
      bpm                      = input.bpm;
      patientPseudonym         = input.patientPseudonym;
      patientAge               = input.patientAge;
      patientSex               = input.patientSex;
      patientWeight            = input.patientWeight;
      stethoscopeLocation      = input.stethoscopeLocation;
      stethoscopeLocationOther = input.stethoscopeLocationOther;
      suspectedDisease         = input.suspectedDisease;
      suspectedDiseaseOther    = input.suspectedDiseaseOther;
      position                 = input.position;
      breathingState           = input.breathingState;
      qaFlag                   = null;
      audioStorageKey          = input.audioStorageKey;
    };
    _recordings.add(id, rec);
    id;
  };

  public shared query ({ caller }) func getRecordings() : async [RecordingMetadata] {
    _recordings.values().toArray().filter(
      func(r : RecordingMetadata) : Bool { r.owner == caller }
    );
  };

  public shared ({ caller }) func updateQaFlag(id : Text, flag : ?QaFlag) : async Bool {
    switch (_recordings.get(id)) {
      case null { false };
      case (?rec) {
        if (rec.owner != caller) return false;
        _put(id, { rec with qaFlag = flag });
        true;
      };
    };
  };

  public shared ({ caller }) func renameRecording(id : Text, name : Text) : async Bool {
    switch (_recordings.get(id)) {
      case null { false };
      case (?rec) {
        if (rec.owner != caller) return false;
        _put(id, { rec with name });
        true;
      };
    };
  };

  public shared ({ caller }) func updateRecordingMetadata(id : Text, input : UpdateMetadataInput) : async Bool {
    switch (_recordings.get(id)) {
      case null { false };
      case (?rec) {
        if (rec.owner != caller) return false;
        _put(id, {
          rec with
          patientPseudonym         = input.patientPseudonym;
          patientAge               = input.patientAge;
          patientSex               = input.patientSex;
          patientWeight            = input.patientWeight;
          stethoscopeLocation      = input.stethoscopeLocation;
          stethoscopeLocationOther = input.stethoscopeLocationOther;
          suspectedDisease         = input.suspectedDisease;
          suspectedDiseaseOther    = input.suspectedDiseaseOther;
          position                 = input.position;
          breathingState           = input.breathingState;
        });
        true;
      };
    };
  };

  public shared ({ caller }) func deleteRecording(id : Text) : async Bool {
    switch (_recordings.get(id)) {
      case null { false };
      case (?rec) {
        if (rec.owner != caller) return false;
        _recordings.remove(id);
        true;
      };
    };
  };

};
