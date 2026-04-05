export type Language = "en" | "de" | "fr" | "es";

const en = {
  // App-level / menu
  menu_darkMode: "Dark Mode",
  menu_lightMode: "Light Mode",
  menu_appearance: "Appearance",
  menu_playbackSpeed: "Playback Speed",
  menu_recordingInfoExport: "Recording Info Export",
  menu_batchDownload: "Batch Download",
  menu_downloadAll: "Download All {n} WAV File(s)",
  menu_exportBtn: "Export Recording Info ({n})",
  menu_language: "Language",
  menu_profile: "Profile",
  menu_internetIdentity: "Internet Identity",
  menu_logout: "Logout",
  menu_about: "About EasyStetho",
  menu_aboutDesc:
    "Real-time acoustic heartbeat monitor for clinical and personal use.",
  menu_appInfoBtn: "App Info & Usage Guide",

  // Section labels
  section_controls: "CONTROLS",
  section_signal: "SIGNAL",
  section_recordings: "RECORDINGS",

  // Status
  status_standby: "STANDBY",
  status_recording: "● RECORDING",
  status_analyzing: "◎ ANALYZING",
  status_paused: "PAUSED",

  // Controls
  controls_recMode: "● REC",
  controls_analyzeMode: "◎ ANALYZE",

  // Login screen
  login_subtitle: "Real-time heartbeat acoustic monitor",
  login_button: "Login with Internet Identity",
  login_connecting: "Connecting…",
  login_privacy: "Your recordings are private and only accessible to you.",
  login_initializing: "Initializing...",

  // Recording history
  history_empty: "No recordings yet",
  history_deleteConfirm: 'Delete "{name}"?',
  history_noAudio: "Audio file not available for download.",
  qa_rep: "✓ Rep",
  qa_skip: "✕ Skip",
  qa_flag: "Flag",

  // Transport deck
  transport_restart: "Restart",
  transport_stepBack: "Step back 1 second",
  transport_backwardPlay: "Play backwards",
  transport_pause: "Pause",
  transport_forwardPlay: "Play forward",
  transport_stop: "Stop",

  // Metadata sheet
  meta_title_new: "Recording Details",
  meta_title_edit: "Edit Recording Details",
  meta_save: "Save Details",
  meta_update: "Update Details",
  meta_skip: "Skip",
  meta_cancel: "Cancel",
  meta_clipping: "⚠ Clipping",
  meta_noClipping: "✓ No clipping",

  // Metadata sections
  meta_section_patient: "Patient",
  meta_section_location: "Stethoscope Location",
  meta_section_disease: "Suspected Disease / Code",
  meta_section_position: "Position",
  meta_section_breathing: "Breathing",
  meta_section_remarks: "Remarks",

  // Patient fields
  meta_pseudonym: "Pseudonym",
  meta_pseudonymPlaceholder: "e.g. P-001",
  meta_age: "Age",
  meta_agePlaceholder: "yrs",
  meta_sex: "Sex",
  meta_weight: "Weight (kg)",
  meta_weightPlaceholder: "kg",
  meta_remarksPlaceholder: "Additional notes about this recording...",
  meta_specifyLocation: "Specify location…",
  meta_specifyDisease: "Specify disease or ICD code…",

  // Stethoscope locations
  loc_aortic: "Aortic",
  loc_pulmonic: "Pulmonic",
  loc_tricuspid: "Tricuspid",
  loc_mitral: "Mitral (Apex)",
  loc_leftSternal: "Left sternal border",
  loc_rightSternal: "Right sternal border",
  loc_other: "Other",

  // Sex options
  sex_male: "Male",
  sex_female: "Female",
  sex_other: "Other",
  sex_preferNot: "Prefer not to say",

  // Suspected diseases
  disease_normal: "Normal sinus rhythm",
  disease_afib: "Atrial fibrillation (I48)",
  disease_heartFailure: "Heart failure (I50)",
  disease_aorticStenosis: "Aortic stenosis (I35)",
  disease_mitralReg: "Mitral regurgitation (I34)",
  disease_pericarditis: "Pericarditis (I30)",
  disease_other: "Other",

  // Positions
  pos_supine: "Supine",
  pos_sitting: "Sitting",
  pos_leftLateral: "Left lateral decubitus",
  pos_standing: "Standing",

  // Breathing states
  breath_normal: "Normal",
  breath_heldInspiration: "Held inspiration",
  breath_heldExpiration: "Held expiration",
  breath_deep: "Deep breathing",

  // Info modal
  info_title: "EasyStetho — App Info",
  info_close: "Close",
  info_about_title: "About",
  info_about_content:
    "EasyStetho is a real-time acoustic heartbeat monitoring tool designed for clinical documentation and personal health tracking. It captures cardiac sounds through your device microphone, visualizes the audio waveform and frequency spectrum in real time, and stores recordings with full patient metadata for later review.",
  info_recording_title: "Recording",
  info_recording_content:
    "Tap the red circle to start recording. The orange circle activates Analyze mode, which visualizes the signal without saving. Tap the square to stop. After stopping, a metadata sheet appears — fill in patient details, stethoscope location, suspected diagnosis, and notes, or tap Skip to save without metadata.",
  info_playback_title: "Playback & Transport",
  info_playback_content:
    "Select a recording from the list to load it into the transport deck. Use Backward/Forward Play to control direction from the current position. Step Back (↺) rewinds 1 second without pausing — useful for re-examining a specific sound. Pause holds playback; pressing again resumes in the same direction. Stop clears the selection. Playback speed (0.1× to 2×) is adjustable in this menu.",
  info_metadata_title: "Metadata & Export",
  info_metadata_content:
    "Each recording stores automated data (device model, sample rate, clipping status, loudness, SNR) and user-entered clinical data. Tap the pencil icon on any recording to edit its details. Use 'Recording Info Export' in this menu to download all session data as JSON or CSV. WAV files with embedded metadata can be downloaded per recording using the download icon.",
  info_privacy_title: "Data & Privacy",
  info_privacy_content:
    "All recordings are private to your Internet Identity account. No data is shared with third parties. Recordings are stored on the Internet Computer with full user isolation — only you can access your data.",
};

const de: typeof en = {
  // App-level / menu
  menu_darkMode: "Dunkelmodus",
  menu_lightMode: "Hellmodus",
  menu_appearance: "Erscheinungsbild",
  menu_playbackSpeed: "Wiedergabegeschwindigkeit",
  menu_recordingInfoExport: "Aufnahme-Info-Export",
  menu_batchDownload: "Alle herunterladen",
  menu_downloadAll: "Alle {n} WAV-Datei(en) herunterladen",
  menu_exportBtn: "Aufnahmeinfo exportieren ({n})",
  menu_language: "Sprache",
  menu_profile: "Profil",
  menu_internetIdentity: "Internet Identity",
  menu_logout: "Abmelden",
  menu_about: "Über EasyStetho",
  menu_aboutDesc:
    "Echtzeit-Herzgeräusch-Monitor für klinischen und persönlichen Einsatz.",
  menu_appInfoBtn: "App-Info & Benutzerhandbuch",

  // Section labels
  section_controls: "STEUERUNG",
  section_signal: "SIGNAL",
  section_recordings: "AUFNAHMEN",

  // Status
  status_standby: "BEREIT",
  status_recording: "● AUFNAHME",
  status_analyzing: "◎ ANALYSE",
  status_paused: "PAUSIERT",

  // Controls
  controls_recMode: "● AUFN.",
  controls_analyzeMode: "◎ ANALYSE",

  // Login screen
  login_subtitle: "Echtzeit-Herzgeräusch-Monitor",
  login_button: "Mit Internet Identity anmelden",
  login_connecting: "Verbinde…",
  login_privacy: "Ihre Aufnahmen sind privat und nur für Sie zugänglich.",
  login_initializing: "Initialisierung...",

  // Recording history
  history_empty: "Noch keine Aufnahmen",
  history_deleteConfirm: '"{name}" löschen?',
  history_noAudio: "Audiodatei steht nicht zum Download bereit.",
  qa_rep: "✓ Rep.",
  qa_skip: "✕ Überspr.",
  qa_flag: "Markieren",

  // Transport deck
  transport_restart: "Neustart",
  transport_stepBack: "1 Sekunde zurück",
  transport_backwardPlay: "Rückwärts abspielen",
  transport_pause: "Pause",
  transport_forwardPlay: "Vorwärts abspielen",
  transport_stop: "Stopp",

  // Metadata sheet
  meta_title_new: "Aufnahmedetails",
  meta_title_edit: "Aufnahmedetails bearbeiten",
  meta_save: "Details speichern",
  meta_update: "Details aktualisieren",
  meta_skip: "Überspringen",
  meta_cancel: "Abbrechen",
  meta_clipping: "⚠ Clipping",
  meta_noClipping: "✓ Kein Clipping",

  // Metadata sections
  meta_section_patient: "Patient",
  meta_section_location: "Stetoskop-Position",
  meta_section_disease: "Verdachtsdiagnose / Code",
  meta_section_position: "Position",
  meta_section_breathing: "Atmung",
  meta_section_remarks: "Bemerkungen",

  // Patient fields
  meta_pseudonym: "Pseudonym",
  meta_pseudonymPlaceholder: "z.B. P-001",
  meta_age: "Alter",
  meta_agePlaceholder: "Jahre",
  meta_sex: "Geschlecht",
  meta_weight: "Gewicht (kg)",
  meta_weightPlaceholder: "kg",
  meta_remarksPlaceholder: "Zusätzliche Hinweise zu dieser Aufnahme...",
  meta_specifyLocation: "Position angeben…",
  meta_specifyDisease: "Krankheit oder ICD-Code angeben…",

  // Stethoscope locations
  loc_aortic: "Aortal",
  loc_pulmonic: "Pulmonal",
  loc_tricuspid: "Trikuspidal",
  loc_mitral: "Mitral (Apex)",
  loc_leftSternal: "Linker Sternalrand",
  loc_rightSternal: "Rechter Sternalrand",
  loc_other: "Andere",

  // Sex options
  sex_male: "Männlich",
  sex_female: "Weiblich",
  sex_other: "Andere",
  sex_preferNot: "Keine Angabe",

  // Suspected diseases
  disease_normal: "Normaler Sinusrhythmus",
  disease_afib: "Vorhofflimmern (I48)",
  disease_heartFailure: "Herzinsuffizienz (I50)",
  disease_aorticStenosis: "Aortenstenose (I35)",
  disease_mitralReg: "Mitralklappeninsuffizienz (I34)",
  disease_pericarditis: "Perikarditis (I30)",
  disease_other: "Andere",

  // Positions
  pos_supine: "Rückenlage",
  pos_sitting: "Sitzend",
  pos_leftLateral: "Linksseitenlage",
  pos_standing: "Stehend",

  // Breathing states
  breath_normal: "Normal",
  breath_heldInspiration: "Atemstop (Einatmung)",
  breath_heldExpiration: "Atemstop (Ausatmung)",
  breath_deep: "Tiefe Atmung",

  // Info modal
  info_title: "EasyStetho — App-Info",
  info_close: "Schließen",
  info_about_title: "Über die App",
  info_about_content:
    "EasyStetho ist ein Echtzeit-Herzgeräusch-Monitor für klinische Dokumentation und persönliches Gesundheitsmonitoring. Die App nimmt Herztöne über das Gerätemikrofon auf, visualisiert die Wellenform und das Frequenzspektrum in Echtzeit und speichert Aufnahmen mit vollständigen Patientendaten.",
  info_recording_title: "Aufnahme",
  info_recording_content:
    "Tippen Sie auf den roten Kreis, um die Aufnahme zu starten. Der orangefarbene Kreis aktiviert den Analysemodus (ohne Speichern). Tippen Sie auf das Quadrat zum Stoppen. Anschließend öffnet sich ein Metadatenblatt — geben Sie Patientendaten, Stetoskop-Position und Diagnose ein oder tippen Sie auf Überspringen.",
  info_playback_title: "Wiedergabe & Transport",
  info_playback_content:
    "Wählen Sie eine Aufnahme aus der Liste, um sie in das Transport-Deck zu laden. Verwenden Sie Rückwärts-/Vorwärts-Wiedergabe, um die Richtung vom aktuellen Punkt aus zu steuern. Schritt zurück (↺) springt 1 Sekunde zurück, ohne zu pausieren. Pause hält die Wiedergabe; erneutes Drücken setzt sie fort. Die Wiedergabegeschwindigkeit (0,1× bis 2×) ist im Menü einstellbar.",
  info_metadata_title: "Metadaten & Export",
  info_metadata_content:
    "Jede Aufnahme speichert automatisch erfasste Daten (Gerätemodell, Abtastrate, Clipping-Status, Lautstärke, SNR) und vom Benutzer eingegebene klinische Daten. Tippen Sie auf das Stiftsymbol, um Details zu bearbeiten. Verwenden Sie 'Aufnahme-Info-Export' im Menü, um alle Sitzungsdaten als JSON oder CSV herunterzuladen.",
  info_privacy_title: "Datenschutz",
  info_privacy_content:
    "Alle Aufnahmen sind privat und ausschließlich über Ihre Internet Identity zugänglich. Daten werden nicht an Dritte weitergegeben. Aufnahmen werden auf dem Internet Computer mit vollständiger Benutzerisolierung gespeichert.",
};

const fr: typeof en = {
  // App-level / menu
  menu_darkMode: "Mode sombre",
  menu_lightMode: "Mode clair",
  menu_appearance: "Apparence",
  menu_playbackSpeed: "Vitesse de lecture",
  menu_recordingInfoExport: "Export infos enregistrement",
  menu_batchDownload: "Tout télécharger",
  menu_downloadAll: "Télécharger {n} fichier(s) WAV",
  menu_exportBtn: "Exporter les infos ({n})",
  menu_language: "Langue",
  menu_profile: "Profil",
  menu_internetIdentity: "Internet Identity",
  menu_logout: "Déconnexion",
  menu_about: "À propos d'EasyStetho",
  menu_aboutDesc:
    "Moniteur acoustique cardiaque en temps réel pour usage clinique et personnel.",
  menu_appInfoBtn: "Info & Guide d'utilisation",

  // Section labels
  section_controls: "CONTRÔLES",
  section_signal: "SIGNAL",
  section_recordings: "ENREGISTREMENTS",

  // Status
  status_standby: "VEILLE",
  status_recording: "● ENREGISTREMENT",
  status_analyzing: "◎ ANALYSE",
  status_paused: "EN PAUSE",

  // Controls
  controls_recMode: "● ENR.",
  controls_analyzeMode: "◎ ANALYSER",

  // Login screen
  login_subtitle: "Moniteur acoustique cardiaque en temps réel",
  login_button: "Se connecter avec Internet Identity",
  login_connecting: "Connexion…",
  login_privacy:
    "Vos enregistrements sont privés et accessibles uniquement par vous.",
  login_initializing: "Initialisation...",

  // Recording history
  history_empty: "Aucun enregistrement",
  history_deleteConfirm: "Supprimer « {name} » ?",
  history_noAudio: "Fichier audio non disponible au téléchargement.",
  qa_rep: "✓ Rép.",
  qa_skip: "✕ Ignorer",
  qa_flag: "Marquer",

  // Transport deck
  transport_restart: "Redémarrer",
  transport_stepBack: "Reculer d'1 seconde",
  transport_backwardPlay: "Lecture en arrière",
  transport_pause: "Pause",
  transport_forwardPlay: "Lecture en avant",
  transport_stop: "Arrêter",

  // Metadata sheet
  meta_title_new: "Détails de l'enregistrement",
  meta_title_edit: "Modifier les détails",
  meta_save: "Enregistrer",
  meta_update: "Mettre à jour",
  meta_skip: "Ignorer",
  meta_cancel: "Annuler",
  meta_clipping: "⚠ Écrêtage",
  meta_noClipping: "✓ Pas d'écrêtage",

  // Metadata sections
  meta_section_patient: "Patient",
  meta_section_location: "Emplacement du stéthoscope",
  meta_section_disease: "Maladie suspectée / Code",
  meta_section_position: "Position",
  meta_section_breathing: "Respiration",
  meta_section_remarks: "Remarques",

  // Patient fields
  meta_pseudonym: "Pseudonyme",
  meta_pseudonymPlaceholder: "ex. P-001",
  meta_age: "Âge",
  meta_agePlaceholder: "ans",
  meta_sex: "Sexe",
  meta_weight: "Poids (kg)",
  meta_weightPlaceholder: "kg",
  meta_remarksPlaceholder: "Notes supplémentaires sur cet enregistrement...",
  meta_specifyLocation: "Préciser l'emplacement…",
  meta_specifyDisease: "Préciser la maladie ou le code CIM…",

  // Stethoscope locations
  loc_aortic: "Aortique",
  loc_pulmonic: "Pulmonaire",
  loc_tricuspid: "Tricuspide",
  loc_mitral: "Mitral (Apex)",
  loc_leftSternal: "Bord sternal gauche",
  loc_rightSternal: "Bord sternal droit",
  loc_other: "Autre",

  // Sex options
  sex_male: "Masculin",
  sex_female: "Féminin",
  sex_other: "Autre",
  sex_preferNot: "Préfère ne pas dire",

  // Suspected diseases
  disease_normal: "Rythme sinusal normal",
  disease_afib: "Fibrillation auriculaire (I48)",
  disease_heartFailure: "Insuffisance cardiaque (I50)",
  disease_aorticStenosis: "Sténose aortique (I35)",
  disease_mitralReg: "Insuffisance mitrale (I34)",
  disease_pericarditis: "Péricardite (I30)",
  disease_other: "Autre",

  // Positions
  pos_supine: "Décubitus dorsal",
  pos_sitting: "Assis",
  pos_leftLateral: "Décubitus latéral gauche",
  pos_standing: "Debout",

  // Breathing states
  breath_normal: "Normal",
  breath_heldInspiration: "Inspiration bloquée",
  breath_heldExpiration: "Expiration bloquée",
  breath_deep: "Respiration profonde",

  // Info modal
  info_title: "EasyStetho — Info",
  info_close: "Fermer",
  info_about_title: "À propos",
  info_about_content:
    "EasyStetho est un outil de surveillance acoustique cardiaque en temps réel conçu pour la documentation clinique et le suivi de santé personnel. Il capture les sons cardiaques via le microphone de votre appareil, visualise la forme d'onde et le spectre de fréquences en temps réel, et stocke les enregistrements avec des métadonnées complètes.",
  info_recording_title: "Enregistrement",
  info_recording_content:
    "Appuyez sur le cercle rouge pour démarrer l'enregistrement. Le cercle orange active le mode Analyse (sans sauvegarde). Appuyez sur le carré pour arrêter. Une fiche de métadonnées apparaît ensuite — remplissez les informations du patient ou appuyez sur Ignorer.",
  info_playback_title: "Lecture & Transport",
  info_playback_content:
    "Sélectionnez un enregistrement dans la liste pour le charger dans le deck de transport. Utilisez Lecture arrière/avant pour contrôler la direction depuis la position actuelle. Recul (↺) recule d'1 seconde sans pause. La pause maintient la lecture ; appuyer à nouveau reprend dans la même direction. La vitesse de lecture (0,1× à 2×) est réglable dans ce menu.",
  info_metadata_title: "Métadonnées & Export",
  info_metadata_content:
    "Chaque enregistrement stocke des données automatiques (modèle d'appareil, fréquence d'échantillonnage, écrêtage, volume, SNR) et des données cliniques saisies par l'utilisateur. Appuyez sur l'icône crayon pour modifier les détails. Utilisez 'Export infos' dans ce menu pour télécharger toutes les données de session en JSON ou CSV.",
  info_privacy_title: "Données & Confidentialité",
  info_privacy_content:
    "Tous les enregistrements sont privés et accessibles uniquement via votre compte Internet Identity. Aucune donnée n'est partagée avec des tiers. Les enregistrements sont stockés sur l'Internet Computer avec une isolation complète.",
};

const es: typeof en = {
  // App-level / menu
  menu_darkMode: "Modo oscuro",
  menu_lightMode: "Modo claro",
  menu_appearance: "Apariencia",
  menu_playbackSpeed: "Velocidad de reproducción",
  menu_recordingInfoExport: "Exportar info de grabación",
  menu_batchDownload: "Descargar todo",
  menu_downloadAll: "Descargar {n} archivo(s) WAV",
  menu_exportBtn: "Exportar info de grabación ({n})",
  menu_language: "Idioma",
  menu_profile: "Perfil",
  menu_internetIdentity: "Internet Identity",
  menu_logout: "Cerrar sesión",
  menu_about: "Acerca de EasyStetho",
  menu_aboutDesc:
    "Monitor acústico cardíaco en tiempo real para uso clínico y personal.",
  menu_appInfoBtn: "Info de la app y guía de uso",

  // Section labels
  section_controls: "CONTROLES",
  section_signal: "SEÑAL",
  section_recordings: "GRABACIONES",

  // Status
  status_standby: "EN ESPERA",
  status_recording: "● GRABANDO",
  status_analyzing: "◎ ANALIZANDO",
  status_paused: "EN PAUSA",

  // Controls
  controls_recMode: "● GRABAR",
  controls_analyzeMode: "◎ ANALIZAR",

  // Login screen
  login_subtitle: "Monitor acústico de latidos en tiempo real",
  login_button: "Iniciar sesión con Internet Identity",
  login_connecting: "Conectando…",
  login_privacy: "Sus grabaciones son privadas y solo accesibles para usted.",
  login_initializing: "Inicializando...",

  // Recording history
  history_empty: "Sin grabaciones aún",
  history_deleteConfirm: '¿Eliminar "{name}"?',
  history_noAudio: "Archivo de audio no disponible para descarga.",
  qa_rep: "✓ Rep.",
  qa_skip: "✕ Omitir",
  qa_flag: "Marcar",

  // Transport deck
  transport_restart: "Reiniciar",
  transport_stepBack: "Retroceder 1 segundo",
  transport_backwardPlay: "Reproducir hacia atrás",
  transport_pause: "Pausar",
  transport_forwardPlay: "Reproducir hacia adelante",
  transport_stop: "Detener",

  // Metadata sheet
  meta_title_new: "Detalles de grabación",
  meta_title_edit: "Editar detalles de grabación",
  meta_save: "Guardar detalles",
  meta_update: "Actualizar detalles",
  meta_skip: "Omitir",
  meta_cancel: "Cancelar",
  meta_clipping: "⚠ Saturación",
  meta_noClipping: "✓ Sin saturación",

  // Metadata sections
  meta_section_patient: "Paciente",
  meta_section_location: "Ubicación del estetoscopio",
  meta_section_disease: "Enfermedad sospechada / Código",
  meta_section_position: "Posición",
  meta_section_breathing: "Respiración",
  meta_section_remarks: "Observaciones",

  // Patient fields
  meta_pseudonym: "Seudónimo",
  meta_pseudonymPlaceholder: "ej. P-001",
  meta_age: "Edad",
  meta_agePlaceholder: "años",
  meta_sex: "Sexo",
  meta_weight: "Peso (kg)",
  meta_weightPlaceholder: "kg",
  meta_remarksPlaceholder: "Notas adicionales sobre esta grabación...",
  meta_specifyLocation: "Especificar ubicación…",
  meta_specifyDisease: "Especificar enfermedad o código CIE…",

  // Stethoscope locations
  loc_aortic: "Aórtico",
  loc_pulmonic: "Pulmonar",
  loc_tricuspid: "Tricúspide",
  loc_mitral: "Mitral (Ápex)",
  loc_leftSternal: "Borde esternal izquierdo",
  loc_rightSternal: "Borde esternal derecho",
  loc_other: "Otro",

  // Sex options
  sex_male: "Masculino",
  sex_female: "Femenino",
  sex_other: "Otro",
  sex_preferNot: "Prefiero no decir",

  // Suspected diseases
  disease_normal: "Ritmo sinusal normal",
  disease_afib: "Fibrilación auricular (I48)",
  disease_heartFailure: "Insuficiencia cardíaca (I50)",
  disease_aorticStenosis: "Estenosis aórtica (I35)",
  disease_mitralReg: "Insuficiencia mitral (I34)",
  disease_pericarditis: "Pericarditis (I30)",
  disease_other: "Otro",

  // Positions
  pos_supine: "Decúbito supino",
  pos_sitting: "Sentado",
  pos_leftLateral: "Decúbito lateral izquierdo",
  pos_standing: "De pie",

  // Breathing states
  breath_normal: "Normal",
  breath_heldInspiration: "Inspiración sostenida",
  breath_heldExpiration: "Expiración sostenida",
  breath_deep: "Respiración profunda",

  // Info modal
  info_title: "EasyStetho — Info de la app",
  info_close: "Cerrar",
  info_about_title: "Acerca de",
  info_about_content:
    "EasyStetho es una herramienta de monitoreo acústico cardíaco en tiempo real diseñada para documentación clínica y seguimiento de salud personal. Captura sonidos cardíacos a través del micrófono del dispositivo, visualiza la forma de onda y el espectro de frecuencias en tiempo real, y almacena grabaciones con metadatos completos del paciente.",
  info_recording_title: "Grabación",
  info_recording_content:
    "Toque el círculo rojo para iniciar la grabación. El círculo naranja activa el modo Análisis (sin guardar). Toque el cuadrado para detener. Aparecerá una hoja de metadatos — complete los datos del paciente, la ubicación del estetoscopio y el diagnóstico, o toque Omitir para guardar sin metadatos.",
  info_playback_title: "Reproducción & Transporte",
  info_playback_content:
    "Seleccione una grabación de la lista para cargarla en el deck de transporte. Use Reproducción hacia atrás/adelante para controlar la dirección desde la posición actual. Retroceder (↺) rebobina 1 segundo sin pausar. La pausa detiene la reproducción; presionar de nuevo reanuda en la misma dirección. La velocidad (0,1× a 2×) es ajustable en este menú.",
  info_metadata_title: "Metadatos & Exportación",
  info_metadata_content:
    "Cada grabación almacena datos automáticos (modelo del dispositivo, frecuencia de muestreo, saturación, volumen, SNR) y datos clínicos ingresados por el usuario. Toque el ícono de lápiz para editar los detalles. Use 'Exportar info' en este menú para descargar todos los datos de la sesión en JSON o CSV.",
  info_privacy_title: "Datos & Privacidad",
  info_privacy_content:
    "Todas las grabaciones son privadas y solo accesibles a través de su cuenta de Internet Identity. No se comparte ningún dato con terceros. Las grabaciones se almacenan en Internet Computer con aislamiento completo del usuario.",
};

const translations: Record<Language, typeof en> = { en, de, fr, es };

export function getTranslations(lang: Language): typeof en {
  return translations[lang] ?? en;
}

export type Translations = typeof en;
