import type { BillingSuggestion, ProcedureTemplate, TemplateField } from "@/types/procedures";

export type ProcedureStatus = "draft" | "in_progress" | "completed" | "deleted";

export type DashboardKpi = {
  label: string;
  value: string;
  change: string;
};

export type QueuePatient = {
  id: string;
  fullName: string;
  mrn: string;
  dob: string;
  gender: string;
  phone?: string;
  address?: string;
  allergies?: string[];
  specialty: string;
  nextProcedure: string;
  consentStatus: "Signed" | "Pending";
  emrSyncStatus: "Synced" | "Manual review";
};

export type ProcedureRecord = {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn?: string;
  title: string;
  specialty: string;
  status: ProcedureStatus;
  room: string;
  startedAt: string;
  assignedTeam: string[];
  attendingPhysician?: string | null;
  templateId: string;
  noteSummary: string;
};

export type ProcedureImage = {
  id: string;
  procedureId: string;
  filename: string;
  storageUrl: string;
};

export type ReportRecord = {
  id: string;
  procedureId: string;
  pdfUrl: string | null;
  summary: string;
  physician?: string | null;
  sections: { title: string; content: string }[];
};

export type QualityPoint = {
  day: string;
  volume: number;
  quality: number;
};

export type QualityScore = {
  grade: string;
  score: number;
  breakdown: string[];
};

export type ScheduleRecord = {
  id: string;
  patientName: string;
  procedureName: string;
  room: string;
  specialty: string;
  scheduledAt: string;
  status: "Ready" | "Prep in progress" | "Needs consent";
};

export type ConsentRecord = {
  id: string;
  patientName: string;
  formName: string;
  status: "Signed" | "Pending";
  signedAt: string;
};

export type AnalyticsSummary = {
  throughput: DashboardKpi[];
  chart: QualityPoint[];
  qualityScore: QualityScore;
};

const giFields: TemplateField[] = [
  { name: "indication", type: "text", label: "Indication", required: true },
  { name: "prep_quality", type: "select", label: "Prep Quality", options: ["Excellent", "Good", "Fair"] },
  { name: "findings", type: "textarea", label: "Findings", required: true },
  { name: "interventions", type: "textarea", label: "Interventions" },
  { name: "withdrawal_time", type: "number", label: "Withdrawal Time (min)" },
];

const pulmFields: TemplateField[] = [
  { name: "route", type: "select", label: "Airway Route", options: ["Nasal", "Oral", "ET tube"] },
  { name: "sedation", type: "text", label: "Sedation Plan", required: true },
  { name: "specimens", type: "textarea", label: "Specimens" },
  { name: "findings", type: "textarea", label: "Findings", required: true },
  { name: "complications", type: "textarea", label: "Complications" },
];

const cardioFields: TemplateField[] = [
  { name: "access_site", type: "select", label: "Access Site", options: ["Radial", "Femoral"] },
  { name: "hemodynamics", type: "textarea", label: "Hemodynamics", required: true },
  { name: "intervention", type: "textarea", label: "Intervention" },
  { name: "fluoro_time", type: "number", label: "Fluoro Time (min)" },
  { name: "disposition", type: "text", label: "Disposition", required: true },
];

export const procedureTemplates: ProcedureTemplate[] = [
  { id: "tpl_gi_001", name: "Colonoscopy Smart Template", specialty: "Gastroenterology", fields_json: giFields },
  { id: "tpl_pulm_001", name: "Bronchoscopy Airway Template", specialty: "Pulmonology", fields_json: pulmFields },
  { id: "tpl_card_001", name: "Cath Lab Hemodynamics Template", specialty: "Cardiology", fields_json: cardioFields },
];

export const queuePatients: QueuePatient[] = [
  {
    id: "pat_001",
    fullName: "Maya Thompson",
    mrn: "GI-10288",
    dob: "1972-08-16",
    gender: "Female",
    specialty: "Gastroenterology",
    nextProcedure: "Screening colonoscopy",
    consentStatus: "Signed",
    emrSyncStatus: "Synced",
  },
  {
    id: "pat_002",
    fullName: "Rafael Kim",
    mrn: "PUL-22713",
    dob: "1959-05-23",
    gender: "Male",
    specialty: "Pulmonology",
    nextProcedure: "Flexible bronchoscopy",
    consentStatus: "Signed",
    emrSyncStatus: "Synced",
  },
  {
    id: "pat_003",
    fullName: "Nina Patel",
    mrn: "CAR-33019",
    dob: "1965-01-09",
    gender: "Female",
    specialty: "Cardiology",
    nextProcedure: "Diagnostic catheterization",
    consentStatus: "Pending",
    emrSyncStatus: "Manual review",
  },
];

export const procedures: ProcedureRecord[] = [
  {
    id: "proc_001",
    patientId: "pat_001",
    patientName: "Maya Thompson",
    patientMrn: "GI-10288",
    title: "Routine screening colonoscopy",
    specialty: "Gastroenterology",
    status: "in_progress",
    room: "GI Suite 2",
    startedAt: "09:15 AM",
    assignedTeam: ["Dr. Chen", "RN Alex", "Tech Jamie"],
    attendingPhysician: "Dr. Chen",
    templateId: "tpl_gi_001",
    noteSummary: "Cecum reached with excellent bowel preparation. One small sigmoid polyp removed.",
  },
  {
    id: "proc_002",
    patientId: "pat_002",
    patientName: "Rafael Kim",
    patientMrn: "PUL-22713",
    title: "Flexible bronchoscopy with sampling",
    specialty: "Pulmonology",
    status: "draft",
    room: "Pulm Room 1",
    startedAt: "10:00 AM",
    assignedTeam: ["Dr. Singh", "RN Priya", "Tech Taylor"],
    attendingPhysician: "Dr. Singh",
    templateId: "tpl_pulm_001",
    noteSummary: "Airway route prepared. Specimen planning complete.",
  },
  {
    id: "proc_003",
    patientId: "pat_003",
    patientName: "Nina Patel",
    patientMrn: "CAR-33019",
    title: "Diagnostic catheterization",
    specialty: "Cardiology",
    status: "completed",
    room: "Cath Lab B",
    startedAt: "08:20 AM",
    assignedTeam: ["Dr. Rivera", "RN Morgan", "Tech Chris"],
    attendingPhysician: "Dr. Rivera",
    templateId: "tpl_card_001",
    noteSummary: "Hemodynamic review completed. Disposition plan signed off.",
  },
];

export const procedureImages: ProcedureImage[] = [
  { id: "img_001", procedureId: "proc_001", filename: "colonoscopy-1.png", storageUrl: "https://placehold.co/300x200/png" },
  { id: "img_002", procedureId: "proc_003", filename: "cathlab-1.png", storageUrl: "https://placehold.co/300x200/png" },
];

export const billingSuggestions: BillingSuggestion[] = [
  { cpt_code: "45385", icd_code: "Z12.11", description: "Colonoscopy with snare technique", confidence: 0.94 },
  { cpt_code: "31628", icd_code: "R91.8", description: "Bronchoscopy with transbronchial biopsy", confidence: 0.87 },
];

export const reports: ReportRecord[] = [
  {
    id: "rep_001",
    procedureId: "proc_001",
    pdfUrl: null,
    summary: "Routine screening colonoscopy completed with successful polyp removal and no immediate complications.",
    physician: "Dr. Chen",
    sections: [
      { title: "Findings", content: "Cecum reached successfully. One 4 mm sessile polyp identified and removed from the sigmoid colon." },
      { title: "Medications", content: "Propofol 120 mg administered with continuous monitoring." },
      { title: "Disposition", content: "Transferred to PACU in stable condition. Await pathology and routine follow-up." },
    ],
  },
];

export const schedules: ScheduleRecord[] = [
  {
    id: "sch_001",
    patientName: "Maya Thompson",
    procedureName: "Screening colonoscopy",
    room: "GI Suite 2",
    specialty: "Gastroenterology",
    scheduledAt: "09:15 AM",
    status: "Ready",
  },
  {
    id: "sch_002",
    patientName: "Rafael Kim",
    procedureName: "Flexible bronchoscopy",
    room: "Pulm Room 1",
    specialty: "Pulmonology",
    scheduledAt: "10:00 AM",
    status: "Prep in progress",
  },
  {
    id: "sch_003",
    patientName: "Nina Patel",
    procedureName: "Diagnostic catheterization",
    room: "Cath Lab B",
    specialty: "Cardiology",
    scheduledAt: "11:30 AM",
    status: "Needs consent",
  },
];

export const consents: ConsentRecord[] = [
  { id: "con_001", patientName: "Maya Thompson", formName: "Endoscopy consent", status: "Signed", signedAt: "08:52 AM" },
  { id: "con_002", patientName: "Rafael Kim", formName: "Bronchoscopy consent", status: "Signed", signedAt: "09:26 AM" },
  { id: "con_003", patientName: "Nina Patel", formName: "Cath lab consent", status: "Pending", signedAt: "Awaiting signature" },
];

export const analyticsSummary: AnalyticsSummary = {
  throughput: [
    { label: "Procedures today", value: "28", change: "+12% week over week" },
    { label: "Avg. doc time", value: "7.4 min", change: "-18% faster" },
    { label: "Completion rate", value: "96.8%", change: "+2.4 pts" },
    { label: "Billing acceptance", value: "91%", change: "+5 pts" },
  ],
  chart: [
    { day: "Mon", volume: 18, quality: 84 },
    { day: "Tue", volume: 24, quality: 86 },
    { day: "Wed", volume: 20, quality: 88 },
    { day: "Thu", volume: 27, quality: 91 },
    { day: "Fri", volume: 28, quality: 94 },
  ],
  qualityScore: {
    grade: "A",
    score: 94,
    breakdown: ["Documentation complete", "Billing reviewed", "Consent attached", "No compliance gaps"],
  },
};

export const organizationSummary = {
  name: "CityCare Medical Center",
  type: "Regional hospital network",
  specialties: ["Gastroenterology", "Pulmonology", "Cardiology"],
};
