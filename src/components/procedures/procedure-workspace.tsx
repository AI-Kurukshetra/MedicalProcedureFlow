"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Droplets, HeartPulse, ImageIcon, Pill, Plus, Syringe, UserRound, Waves } from "lucide-react";
import toast from "react-hot-toast";

import { BillingCodeCard } from "@/components/procedures/billing-code-card";
import { ImageCapture } from "@/components/procedures/image-capture";
import { ProcedureForm } from "@/components/procedures/procedure-form";
import { billingSuggestions } from "@/lib/mock-data";
import type { ProcedureImage, ProcedureRecord, QueuePatient } from "@/lib/mock-data";
import type { ProcedureTemplate } from "@/types/procedures";

type LogEntry = {
  time: string;
  type: "Med" | "Free Text" | "Vitals" | "O2" | "IV";
  description: string;
  meta: string;
};

const logEntries: LogEntry[] = [
  { time: "03/13/20, 02:12:14 PM", type: "Med", description: "Benadryl IV", meta: "Given: 25mg" },
  { time: "03/13/20, 02:11:56 PM", type: "Free Text", description: "Note: Abdominal pressure applied", meta: "" },
  { time: "03/13/20, 02:11:40 PM", type: "Vitals", description: "HR: 69 SPO2: 91 RR: 41 BP: 129/79 ETCO2: 41", meta: "" },
  { time: "03/13/20, 02:10:57 PM", type: "Free Text", description: "Note: Patient positioned on back", meta: "" },
  { time: "03/13/20, 02:10:35 PM", type: "O2", description: "dose: 2 unit: LPM", meta: "" },
  { time: "03/13/20, 02:10:30 PM", type: "IV", description: "Normal Saline", meta: "Given: 1,000mL" },
  { time: "03/13/20, 02:10:21 PM", type: "Vitals", description: "HR: 70 SPO2: 99 RR: 41 BP: 125/85 ETCO2: 41", meta: "" },
  { time: "03/13/20, 02:09:52 PM", type: "Med", description: "Fentanyl IV", meta: "Given: 25mcg" },
];

const workflowSections = [
  "Endoscopes",
  "Attending Dr. Participation",
  "Pre-Anesthesia Assessment",
  "Difficulty/Tolerance",
  "Patient Profile",
  "Indication",
  "Conditions",
  "Medications",
  "Moderate Sedation",
  "Findings",
  "Complications",
  "Estimated Blood Loss",
  "Impression",
  "Recommendation",
  "Patient Instructions",
];

const detailsBySection: Record<string, string> = {
  Endoscopes: "Scope set A12 and backup A15 are assigned and validated for this room.",
  "Attending Dr. Participation": "Attending physician is present and all supervision checkpoints are complete.",
  "Pre-Anesthesia Assessment": "ASA class and airway exam are documented, and sedation safety checks are complete.",
  "Difficulty/Tolerance": "Tolerance remains stable with no escalation flags at this stage.",
  "Patient Profile": "Demographics, allergies, risk factors, and consent context are verified.",
  Indication: "Procedure indication and clinical rationale were reviewed before start.",
  Conditions: "Relevant conditions and history are attached to this case.",
  Medications: "Medication administration log is active and synchronized with procedure timeline.",
  "Moderate Sedation": "Sedation protocol is active with ongoing vitals checks.",
  Findings: "All clinical findings can be structured in the form below.",
  Complications: "No immediate complications are currently documented.",
  "Estimated Blood Loss": "Estimated blood loss remains minimal.",
  Impression: "Impression summary can be finalized after findings confirmation.",
  Recommendation: "Recommendation and follow-up can be completed before report signing.",
  "Patient Instructions": "Discharge and recovery instructions are prepared for release.",
};

const medicationRows = [
  { name: "Fentanyl IV", dose: "50 mcg", icon: Pill },
  { name: "Lidocaine 4%", dose: "3 mL", icon: Droplets },
  { name: "Benadryl IV", dose: "25 mg", icon: HeartPulse },
  { name: "Atropine IV", dose: "0.4 mg", icon: Pill },
  { name: "Narcan IV", dose: "0.4 mg", icon: Pill },
  { name: "Flumazenil", dose: "0.2 mg", icon: Pill },
];

const logTabs = ["All Entries", "Medications", "IVs", "O2", "Vitals", "Custom"] as const;
type LogTab = (typeof logTabs)[number];
type WorkflowStep = "Pre-procedure" | "Procedure" | "Post-procedure";

const workflowStepDetails: Record<WorkflowStep, string> = {
  "Pre-procedure": "Identity, consent, allergies, and pre-sedation checks are reviewed before scope start.",
  Procedure: "Live documentation, medication events, and findings capture are active.",
  "Post-procedure": "Recovery checks, discharge details, and report finalization are completed.",
};

export function ProcedureWorkspace({
  procedure,
  patient,
  template,
  images,
  initialFields,
}: {
  procedure: ProcedureRecord;
  patient: QueuePatient;
  template: ProcedureTemplate;
  images: ProcedureImage[];
  initialFields: Record<string, string>;
}) {
  const [activeTab, setActiveTab] = useState<LogTab>("All Entries");
  const [activeSection, setActiveSection] = useState<string>("Findings");
  const [activeMedication, setActiveMedication] = useState<string>("Fentanyl IV");
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowStep>("Procedure");
  const [procedureLogEntries, setProcedureLogEntries] = useState<LogEntry[]>(logEntries);
  const [medications, setMedications] = useState(medicationRows);
  const [medicationView, setMedicationView] = useState<"favorites" | "all">("favorites");
  const [liveNotesText, setLiveNotesText] = useState<string>(
    typeof initialFields.findings === "string" && initialFields.findings.trim().length > 0
      ? initialFields.findings
      : procedure.noteSummary,
  );
  const activeSectionRef = useRef<HTMLDivElement | null>(null);

  const filteredEntries = useMemo(() => {
    if (activeTab === "All Entries" || activeTab === "Custom") {
      return procedureLogEntries;
    }

    const map: Record<Exclude<LogTab, "All Entries" | "Custom">, LogEntry["type"]> = {
      Medications: "Med",
      IVs: "IV",
      O2: "O2",
      Vitals: "Vitals",
    };

    return procedureLogEntries.filter((entry) => entry.type === map[activeTab as Exclude<LogTab, "All Entries" | "Custom">]);
  }, [activeTab, procedureLogEntries]);

  function getCurrentTime() {
    return new Date().toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  function addLogEntry(entry: LogEntry) {
    setProcedureLogEntries((current) => [entry, ...current]);
    setActiveTab("All Entries");
  }

  function parseDose(dose: string) {
    const [value, unit] = dose.split(" ");
    return {
      value: Number.parseFloat(value),
      unit: unit ?? "",
    };
  }

  function formatDose(value: number, unit: string) {
    const normalized = Number.isInteger(value) ? String(value) : value.toFixed(1);
    return `${normalized} ${unit}`.trim();
  }

  function adjustMedicationDose(name: string, delta: number) {
    setMedications((current) =>
      current.map((item) => {
        if (item.name !== name) {
          return item;
        }

        const { value, unit } = parseDose(item.dose);
        const nextValue = Math.max(0, value + delta);
        return { ...item, dose: formatDose(nextValue, unit) };
      }),
    );
  }

  function addMedicationToLog(name: string, dose: string) {
    addLogEntry({
      time: getCurrentTime(),
      type: "Med",
      description: name,
      meta: `Given: ${dose}`,
    });
    toast.success(`${name} added to procedure log.`);
  }

  const visibleMedications = medicationView === "all" ? medications : medications.slice(0, 4);
  const attendingPhysician = procedure.attendingPhysician ?? "Not assigned";

  return (
    <div className="enterprise-card fade-rise overflow-hidden rounded-[2rem]">
      <div className="brand-gradient flex items-center justify-between px-6 py-4 text-white">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-white/80">Procedure Workspace</p>
          <h1 className="headline-font mt-1 text-3xl font-bold tracking-tight">{patient.fullName} - {procedure.specialty}</h1>
        </div>
        <div className="text-sm text-white/90">{procedure.room} • {procedure.startedAt}</div>
      </div>

      <div className="flex min-h-[860px] flex-col xl:grid xl:grid-cols-[18rem_minmax(0,1fr)_22rem]">
        <aside className="border-b border-slate-200 bg-[#f4f5f7] xl:border-r xl:border-b-0">
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <UserRound className="size-4 text-[#7b1cff]" />
              <Link href={`/dashboard/patients/${patient.id}`} className="rounded px-1 py-0.5 transition hover:bg-white">
                {patient.fullName}
              </Link>
            </div>
            <p className="mt-2 text-xs text-slate-500">Patient MRN: {patient.mrn}</p>
            <p className="mt-1 text-xs text-slate-500">DOB: {patient.dob}</p>
            <p className="mt-1 text-xs text-slate-500">Attending: {attendingPhysician}</p>
            {procedure.assignedTeam.length ? (
              <p className="mt-1 text-xs text-slate-500">Team: {procedure.assignedTeam.join(", ")}</p>
            ) : null}
            <div className="mt-3 flex gap-2 text-xs">
              <Link href={`/dashboard/patients/${patient.id}`} className="rounded bg-white px-2 py-1 font-medium text-[#7b1cff] transition hover:bg-slate-100">
                Open patient
              </Link>
              <Link href={`/dashboard/procedures/${procedure.id}/report`} className="rounded bg-white px-2 py-1 font-medium text-slate-700 transition hover:bg-slate-100 hover:text-[#7b1cff]">
                View report
              </Link>
            </div>
          </div>

          <div className="border-b border-slate-200 p-4">
            <div className="text-lg font-semibold text-slate-900">Vitals</div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm text-slate-700">
              {[
                ["BP", "122 / 84"],
                ["Pulse", "71"],
                ["Resp", "39"],
                ["ETCO2", "44"],
                ["SpO2", "92"],
                ["Temp", "98.1"],
              ].map(([label, value]) => (
                <div key={label} className="border-b border-slate-200 pb-2">
                  <div className="text-xs uppercase tracking-[0.14em] text-slate-400">{label}</div>
                  <div className="mt-1 font-medium text-slate-900">{value}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                addLogEntry({
                  time: getCurrentTime(),
                  type: "Vitals",
                  description: "HR: 71 SPO2: 92 RR: 39 BP: 122/84 ETCO2: 44",
                  meta: "Captured from monitor",
                });
                toast.success("Vitals added to log.");
              }}
              className="mt-4 w-full rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600"
            >
              Add to log
            </button>
          </div>

          <div className="border-b border-slate-200 p-4">
            <div className="text-sm font-semibold text-slate-900">Workflows</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              {(["Pre-procedure", "Procedure", "Post-procedure"] as WorkflowStep[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setActiveWorkflow(item);
                    addLogEntry({
                      time: getCurrentTime(),
                      type: "Free Text",
                      description: `Workflow changed: ${item}`,
                      meta: "",
                    });
                  }}
                  className={`block w-full rounded px-2 py-1 text-left transition ${
                    activeWorkflow === item ? "bg-white font-semibold text-slate-900" : "hover:bg-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-600">{workflowStepDetails[activeWorkflow]}</div>
          </div>

          <div className="border-b border-slate-200 p-4">
            <div className="text-sm font-semibold text-slate-900">Comments</div>
            <button
              type="button"
              onClick={() => setActiveTab("All Entries")}
              className="mt-3 text-sm font-medium text-[#7b1cff] hover:underline"
            >
              Procedure Log
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-3 xl:grid-cols-1">
            {workflowSections.map((section) => (
              <button
                key={section}
                type="button"
                onClick={() => {
                  setActiveSection(section);
                  requestAnimationFrame(() => {
                    activeSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }}
                className={`rounded-xl border border-slate-200 px-3 py-2 text-left text-sm transition xl:w-full ${
                  activeSection === section
                    ? "border-[#7b1cff] bg-[#f5efff] font-semibold text-[#31145f]"
                    : "bg-white text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                }`}
              >
                {section}
              </button>
            ))}
          </div>
        </aside>

        <section className="border-b border-slate-200 bg-white xl:border-r xl:border-b-0">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="headline-font text-[2.1rem] font-bold tracking-tight text-slate-900">Procedure log</h2>
            <div className="mt-4 flex gap-6 overflow-x-auto border-b border-[#dfd0f3] text-sm">
              {logTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 border-b-2 px-2 pb-3 ${
                    activeTab === tab
                      ? "border-[#8c53ff] font-semibold text-slate-900"
                      : "border-transparent text-slate-500 transition hover:text-slate-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center gap-5 text-slate-700">
              <Syringe className="size-5" />
              <div className="text-xl font-semibold">IV</div>
              <Waves className="size-5" />
              <div className="text-xl font-semibold">O2</div>
              <Plus className="size-5" />
              <div className="text-xl font-semibold">Vitals</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead className="bg-[linear-gradient(90deg,_#fbf9ff_0%,_#f6f8ff_100%)] text-slate-500">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-3 text-left font-medium">Time</th>
                  <th className="border-b border-slate-200 px-4 py-3 text-left font-medium">Type</th>
                  <th className="border-b border-slate-200 px-4 py-3 text-left font-medium">Description</th>
                  <th className="border-b border-slate-200 px-4 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => (
                  <tr key={`${entry.time}-${entry.description}`} className="border-b border-slate-200 text-slate-700 transition hover:bg-slate-50">
                    <td className="px-4 py-3">{entry.time}</td>
                    <td className="px-4 py-3">{entry.type}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{entry.description}</td>
                    <td className="px-4 py-3 text-slate-500">{entry.meta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-5 border-t border-slate-200 p-5">
            <div ref={activeSectionRef} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-900">{activeSection}</div>
              <div className="mt-2 text-sm text-slate-500">{detailsBySection[activeSection] ?? "Section details available."}</div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Patient profile</div>
                <div className="mt-2 text-sm text-slate-500">{patient.fullName} • {patient.gender} • {patient.specialty}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Indication</div>
                <div className="mt-2 text-sm text-slate-500">{procedure.title}</div>
              </div>
            </div>

            <ProcedureForm
              procedureId={procedure.id}
              template={template}
              initialFields={initialFields}
              onNotesChange={(text) => {
                if (text.trim().length > 0) {
                  setLiveNotesText(text);
                }
              }}
            />

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Impression</div>
                <div className="mt-2 whitespace-pre-wrap text-sm text-slate-500">{liveNotesText}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Recommendation</div>
                <div className="mt-2 text-sm text-slate-500">Follow-up interval, pathology review, and discharge instructions can be finalized in the generated report.</div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ImageIcon className="size-4 text-[#7b1cff]" />
                Image review
              </div>
              <div className="mt-4">
                <ImageCapture procedureId={procedure.id} initialImages={images} />
              </div>
            </div>
          </div>
        </section>

        <aside className="bg-[#faf8fc] xl:sticky xl:top-4 xl:h-[calc(100vh-7rem)] xl:overflow-y-auto">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="headline-font text-3xl font-bold tracking-tight text-slate-900">Medication</div>
            <div className="mt-3 inline-flex rounded-md bg-[#f2e9fb] p-1 text-xs">
              <button
                type="button"
                onClick={() => setMedicationView("favorites")}
                className={`rounded px-3 py-2 ${medicationView === "favorites" ? "bg-white font-medium text-[#7b1cff]" : "text-slate-500 transition hover:text-slate-800"}`}
              >
                Favorites
              </button>
              <button
                type="button"
                onClick={() => setMedicationView("all")}
                className={`px-3 py-2 ${medicationView === "all" ? "rounded bg-white font-medium text-[#7b1cff]" : "text-slate-500 transition hover:text-slate-800"}`}
              >
                View All
              </button>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              Selected medication: <span className="font-semibold text-slate-900">{activeMedication}</span>
            </div>
            <div className="grid gap-3">
              {visibleMedications.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.name}
                    className={`grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                      activeMedication === item.name
                        ? "border-[#7b1cff] bg-[#f7f2ff]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-[0_8px_20px_rgba(15,23,42,0.08)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveMedication(item.name)}
                      className="flex items-center gap-2 text-left text-sm text-slate-700"
                    >
                      <Icon className="size-4 text-[#7b1cff]" />
                      {item.name}
                    </button>
                    <div className="rounded border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">{item.dose}</div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <button
                        type="button"
                        onClick={() => adjustMedicationDose(item.name, 0.1)}
                        className="rounded px-1 text-base hover:bg-slate-100"
                        aria-label={`Increase dose for ${item.name}`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => addMedicationToLog(item.name, item.dose)}
                        className="rounded px-1 text-sm hover:bg-slate-100"
                        aria-label={`Add ${item.name} to log`}
                      >
                        ▣
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-900">Selected medication</div>
              <div className="mt-2 text-sm text-slate-600">{activeMedication}</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-900">Moderate sedation</div>
              <div className="mt-2 text-sm text-slate-500">Sedation-ready medications and vitals references are available for the nursing workflow.</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-semibold text-slate-900">AI billing code suggestions</div>
              <div className="mt-4 space-y-3">
                {billingSuggestions.map((item) => (
                  <BillingCodeCard key={`${item.cpt_code}-${item.icd_code}`} suggestion={item} />
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
