import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useEffect, useState } from "react";
import type { RecordingSession } from "../hooks/useAudioCapture";
import type { Translations } from "../i18n";

// English canonical values (stored in backend)
const STETHOSCOPE_LOCATION_KEYS = [
  "Aortic",
  "Pulmonic",
  "Tricuspid",
  "Mitral (Apex)",
  "Left sternal border",
  "Right sternal border",
  "Other",
] as const;

const SUSPECTED_DISEASE_KEYS = [
  "Normal sinus rhythm",
  "Atrial fibrillation (I48)",
  "Heart failure (I50)",
  "Aortic stenosis (I35)",
  "Mitral regurgitation (I34)",
  "Pericarditis (I30)",
  "Other",
] as const;

const SEX_OPTION_KEYS = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
] as const;

const POSITION_KEYS = [
  "Supine",
  "Sitting",
  "Left lateral decubitus",
  "Standing",
] as const;

const BREATHING_STATE_KEYS = [
  "Normal",
  "Held inspiration",
  "Held expiration",
  "Deep breathing",
] as const;

interface RecordingMetadataSheetProps {
  open: boolean;
  session: RecordingSession | null;
  onSave: (updated: RecordingSession) => void;
  onClose?: () => void;
  darkMode: boolean;
  isEditing?: boolean;
  t: Translations;
}

export function RecordingMetadataSheet({
  open,
  session,
  onSave,
  onClose,
  darkMode,
  isEditing = false,
  t,
}: RecordingMetadataSheetProps) {
  const [patientPseudonym, setPatientPseudonym] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientSex, setPatientSex] = useState("");
  const [patientWeight, setPatientWeight] = useState("");
  const [stethoscopeLocation, setStethoscopeLocation] = useState("Aortic");
  const [stethoscopeLocationOther, setStethoscopeLocationOther] = useState("");
  const [suspectedDisease, setSuspectedDisease] = useState(
    "Normal sinus rhythm",
  );
  const [suspectedDiseaseOther, setSuspectedDiseaseOther] = useState("");
  const [position, setPosition] = useState("Supine");
  const [breathingState, setBreathingState] = useState("Normal");
  const [remarks, setRemarks] = useState("");

  // Reset form when a new session is pending
  useEffect(() => {
    if (session) {
      setPatientPseudonym(session.patientPseudonym ?? "");
      setPatientAge(
        session.patientAge != null ? String(session.patientAge) : "",
      );
      setPatientSex(session.patientSex ?? "");
      setPatientWeight(
        session.patientWeight != null ? String(session.patientWeight) : "",
      );
      setStethoscopeLocation(session.stethoscopeLocation ?? "Aortic");
      setStethoscopeLocationOther(session.stethoscopeLocationOther ?? "");
      setSuspectedDisease(session.suspectedDisease ?? "Normal sinus rhythm");
      setSuspectedDiseaseOther(session.suspectedDiseaseOther ?? "");
      setPosition(session.position ?? "Supine");
      setBreathingState(session.breathingState ?? "Normal");
      setRemarks(session.remarks ?? "");
    }
  }, [session]);

  if (!session) return null;

  const buildUpdated = (): RecordingSession => ({
    ...session,
    patientPseudonym: patientPseudonym.trim(),
    patientAge: patientAge !== "" ? Number(patientAge) : null,
    patientSex: patientSex || null,
    patientWeight: patientWeight !== "" ? Number(patientWeight) : null,
    stethoscopeLocation,
    stethoscopeLocationOther:
      stethoscopeLocation === "Other"
        ? stethoscopeLocationOther.trim() || null
        : null,
    suspectedDisease,
    suspectedDiseaseOther:
      suspectedDisease === "Other"
        ? suspectedDiseaseOther.trim() || null
        : null,
    position,
    breathingState,
    remarks: remarks.trim() || null,
  });

  const handleSave = () => {
    onSave(buildUpdated());
    onClose?.();
  };

  const handleSkipOrCancel = () => {
    if (isEditing) {
      onClose?.();
    } else {
      onSave({ ...session });
    }
  };

  const bg = darkMode ? "#121A1B" : "#F2F6F7";
  const border = darkMode ? "1px solid #1E2B2B" : "1px solid #C8D8D8";
  const textPrimary = darkMode ? "#F2F6F7" : "#1A2828";
  const textMuted = darkMode ? "#A7B0B2" : "#4A6060";
  const inputBg = darkMode ? "rgba(30,43,43,0.5)" : "rgba(220,235,235,0.5)";
  const sectionBg = darkMode ? "rgba(18,26,27,0.8)" : "rgba(235,245,245,0.8)";

  const clippingColor = session.clippingFlag ? "#EF4444" : "#22E37A";

  // Translated display labels for stethoscope locations
  const STETHOSCOPE_LOCATIONS: { value: string; label: string }[] = [
    { value: "Aortic", label: t.loc_aortic },
    { value: "Pulmonic", label: t.loc_pulmonic },
    { value: "Tricuspid", label: t.loc_tricuspid },
    { value: "Mitral (Apex)", label: t.loc_mitral },
    { value: "Left sternal border", label: t.loc_leftSternal },
    { value: "Right sternal border", label: t.loc_rightSternal },
    { value: "Other", label: t.loc_other },
  ];

  // Translated display labels for diseases
  const SUSPECTED_DISEASES: { value: string; label: string }[] = [
    { value: "Normal sinus rhythm", label: t.disease_normal },
    { value: "Atrial fibrillation (I48)", label: t.disease_afib },
    { value: "Heart failure (I50)", label: t.disease_heartFailure },
    { value: "Aortic stenosis (I35)", label: t.disease_aorticStenosis },
    { value: "Mitral regurgitation (I34)", label: t.disease_mitralReg },
    { value: "Pericarditis (I30)", label: t.disease_pericarditis },
    { value: "Other", label: t.disease_other },
  ];

  // Translated sex options
  const SEX_OPTIONS: { value: string; label: string }[] = [
    { value: "Male", label: t.sex_male },
    { value: "Female", label: t.sex_female },
    { value: "Other", label: t.sex_other },
    { value: "Prefer not to say", label: t.sex_preferNot },
  ];

  // Translated positions
  const POSITIONS: { value: string; label: string }[] = [
    { value: "Supine", label: t.pos_supine },
    { value: "Sitting", label: t.pos_sitting },
    { value: "Left lateral decubitus", label: t.pos_leftLateral },
    { value: "Standing", label: t.pos_standing },
  ];

  // Translated breathing states
  const BREATHING_STATES: { value: string; label: string }[] = [
    { value: "Normal", label: t.breath_normal },
    { value: "Held inspiration", label: t.breath_heldInspiration },
    { value: "Held expiration", label: t.breath_heldExpiration },
    { value: "Deep breathing", label: t.breath_deep },
  ];

  // Suppress unused variable warnings for const arrays (they define the canonical set)
  void STETHOSCOPE_LOCATION_KEYS;
  void SUSPECTED_DISEASE_KEYS;
  void SEX_OPTION_KEYS;
  void POSITION_KEYS;
  void BREATHING_STATE_KEYS;

  return (
    <Sheet open={open} modal>
      <SheetContent
        side="bottom"
        className="rounded-t-2xl overflow-y-auto [&>button]:hidden"
        style={{
          background: bg,
          borderTop: border,
          maxHeight: "88vh",
          paddingBottom: "env(safe-area-inset-bottom, 16px)",
        }}
        data-ocid="metadata.sheet"
        // Prevent closing by outside click — we handle save/skip explicitly
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <SheetHeader className="mb-4 relative">
          {/* Custom close button that calls handleSkipOrCancel */}
          <button
            type="button"
            onClick={handleSkipOrCancel}
            data-ocid="metadata.close_button"
            className="absolute top-0 right-0 w-7 h-7 rounded-md flex items-center justify-center transition-colors hover:bg-white/5"
            style={{ color: textMuted, border: "1px solid transparent" }}
            aria-label="Close"
          >
            <svg
              viewBox="0 0 12 12"
              width="12"
              height="12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="2" y1="2" x2="10" y2="10" />
              <line x1="10" y1="2" x2="2" y2="10" />
            </svg>
          </button>
          <SheetTitle
            className="text-left text-sm font-mono tracking-widest uppercase"
            style={{ color: "#22E37A" }}
          >
            {isEditing ? t.meta_title_edit : t.meta_title_new}
          </SheetTitle>
          {/* Auto-collected info badges */}
          <div className="flex flex-wrap gap-1.5 mt-1">
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full"
              style={{
                background: darkMode
                  ? "rgba(30,43,43,0.6)"
                  : "rgba(200,220,220,0.5)",
                border,
                color: textMuted,
              }}
            >
              📱 {session.smartphoneModel}
            </span>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full"
              style={{
                background: darkMode
                  ? "rgba(30,43,43,0.6)"
                  : "rgba(200,220,220,0.5)",
                border,
                color: textMuted,
              }}
            >
              🎙️ {session.sampleRate.toLocaleString()} Hz
            </span>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full"
              style={{
                background: session.clippingFlag
                  ? "rgba(239,68,68,0.1)"
                  : "rgba(34,227,122,0.08)",
                border: `1px solid ${clippingColor}40`,
                color: clippingColor,
              }}
            >
              {session.clippingFlag ? t.meta_clipping : t.meta_noClipping}
            </span>
            {session.meanLoudness != null && (
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                style={{
                  background: darkMode
                    ? "rgba(30,43,43,0.6)"
                    : "rgba(200,220,220,0.5)",
                  border,
                  color: textMuted,
                }}
              >
                🔊 {session.meanLoudness.toFixed(1)} dBFS
              </span>
            )}
            {session.snrEstimate != null && (
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                style={{
                  background: darkMode
                    ? "rgba(30,43,43,0.6)"
                    : "rgba(200,220,220,0.5)",
                  border,
                  color: textMuted,
                }}
              >
                SNR {session.snrEstimate.toFixed(1)} dB
              </span>
            )}
          </div>
        </SheetHeader>

        <div className="flex flex-col gap-4 pb-24">
          {/* Patient info */}
          <FieldSection
            label={t.meta_section_patient}
            sectionBg={sectionBg}
            border={border}
          >
            {/* Pseudonym */}
            <div className="flex flex-col gap-1">
              <Label
                htmlFor="patient-pseudonym"
                className="text-[11px] font-mono"
                style={{ color: textMuted }}
              >
                {t.meta_pseudonym}
              </Label>
              <Input
                id="patient-pseudonym"
                data-ocid="metadata.input"
                placeholder={t.meta_pseudonymPlaceholder}
                value={patientPseudonym}
                onChange={(e) => setPatientPseudonym(e.target.value)}
                className="h-8 text-xs"
                style={{
                  background: inputBg,
                  border,
                  color: textPrimary,
                }}
              />
            </div>

            {/* Age + Sex + Weight in a row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="patient-age"
                  className="text-[11px] font-mono"
                  style={{ color: textMuted }}
                >
                  {t.meta_age}
                </Label>
                <Input
                  id="patient-age"
                  data-ocid="metadata.input"
                  type="number"
                  min={0}
                  max={150}
                  placeholder={t.meta_agePlaceholder}
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  className="h-8 text-xs"
                  style={{
                    background: inputBg,
                    border,
                    color: textPrimary,
                  }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label
                  className="text-[11px] font-mono"
                  style={{ color: textMuted }}
                >
                  {t.meta_sex}
                </Label>
                <Select value={patientSex} onValueChange={setPatientSex}>
                  <SelectTrigger
                    data-ocid="metadata.select"
                    className="h-8 text-xs"
                    style={{
                      background: inputBg,
                      border,
                      color: patientSex ? textPrimary : textMuted,
                    }}
                  >
                    <SelectValue placeholder="—" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEX_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="patient-weight"
                  className="text-[11px] font-mono"
                  style={{ color: textMuted }}
                >
                  {t.meta_weight}
                </Label>
                <Input
                  id="patient-weight"
                  data-ocid="metadata.input"
                  type="number"
                  min={0}
                  placeholder={t.meta_weightPlaceholder}
                  value={patientWeight}
                  onChange={(e) => setPatientWeight(e.target.value)}
                  className="h-8 text-xs"
                  style={{
                    background: inputBg,
                    border,
                    color: textPrimary,
                  }}
                />
              </div>
            </div>
          </FieldSection>

          {/* Stethoscope location */}
          <FieldSection
            label={t.meta_section_location}
            sectionBg={sectionBg}
            border={border}
          >
            <Select
              value={stethoscopeLocation}
              onValueChange={setStethoscopeLocation}
            >
              <SelectTrigger
                data-ocid="metadata.select"
                className="h-8 text-xs"
                style={{ background: inputBg, border, color: textPrimary }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STETHOSCOPE_LOCATIONS.map((loc) => (
                  <SelectItem key={loc.value} value={loc.value}>
                    {loc.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {stethoscopeLocation === "Other" && (
              <Input
                data-ocid="metadata.input"
                placeholder={t.meta_specifyLocation}
                value={stethoscopeLocationOther}
                onChange={(e) => setStethoscopeLocationOther(e.target.value)}
                className="h-8 text-xs mt-2"
                style={{ background: inputBg, border, color: textPrimary }}
              />
            )}
          </FieldSection>

          {/* Suspected disease */}
          <FieldSection
            label={t.meta_section_disease}
            sectionBg={sectionBg}
            border={border}
          >
            <Select
              value={suspectedDisease}
              onValueChange={setSuspectedDisease}
            >
              <SelectTrigger
                data-ocid="metadata.select"
                className="h-8 text-xs"
                style={{ background: inputBg, border, color: textPrimary }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUSPECTED_DISEASES.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {suspectedDisease === "Other" && (
              <Input
                data-ocid="metadata.input"
                placeholder={t.meta_specifyDisease}
                value={suspectedDiseaseOther}
                onChange={(e) => setSuspectedDiseaseOther(e.target.value)}
                className="h-8 text-xs mt-2"
                style={{ background: inputBg, border, color: textPrimary }}
              />
            )}
          </FieldSection>

          {/* Position + Breathing */}
          <div className="grid grid-cols-2 gap-3">
            <FieldSection
              label={t.meta_section_position}
              sectionBg={sectionBg}
              border={border}
            >
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger
                  data-ocid="metadata.select"
                  className="h-8 text-xs"
                  style={{ background: inputBg, border, color: textPrimary }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {POSITIONS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldSection>

            <FieldSection
              label={t.meta_section_breathing}
              sectionBg={sectionBg}
              border={border}
            >
              <Select value={breathingState} onValueChange={setBreathingState}>
                <SelectTrigger
                  data-ocid="metadata.select"
                  className="h-8 text-xs"
                  style={{ background: inputBg, border, color: textPrimary }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BREATHING_STATES.map((b) => (
                    <SelectItem key={b.value} value={b.value}>
                      {b.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldSection>
          </div>

          {/* Remarks */}
          <FieldSection
            label={t.meta_section_remarks}
            sectionBg={sectionBg}
            border={border}
          >
            <textarea
              placeholder={t.meta_remarksPlaceholder}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              className="w-full text-xs resize-none rounded-md px-2 py-1.5"
              style={{
                background: inputBg,
                border,
                color: textPrimary,
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          </FieldSection>
        </div>

        {/* Fixed bottom action bar */}
        <div
          className="fixed bottom-0 left-0 right-0 flex gap-3 px-4 py-3"
          style={{
            background: bg,
            borderTop: border,
            paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
          }}
        >
          <Button
            variant="outline"
            className="flex-1 h-10 text-xs font-mono"
            onClick={handleSkipOrCancel}
            data-ocid="metadata.cancel_button"
            style={{
              background: "transparent",
              border,
              color: textMuted,
            }}
          >
            {isEditing ? t.meta_cancel : t.meta_skip}
          </Button>
          <Button
            className="flex-1 h-10 text-xs font-mono font-semibold"
            onClick={handleSave}
            data-ocid="metadata.submit_button"
            style={{
              background: "rgba(34,227,122,0.15)",
              border: "1px solid rgba(34,227,122,0.4)",
              color: "#22E37A",
            }}
          >
            {isEditing ? t.meta_update : t.meta_save}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FieldSection({
  label,
  children,
  sectionBg,
  border,
}: {
  label: string;
  children: React.ReactNode;
  sectionBg: string;
  border: string;
}) {
  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-2"
      style={{ background: sectionBg, border }}
    >
      <span
        className="text-[10px] font-mono tracking-widest uppercase"
        style={{ color: "rgba(167,176,178,0.6)" }}
      >
        {label}
      </span>
      {children}
    </div>
  );
}
