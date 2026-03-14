import { notFound } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";

import {
  analyticsSummary,
  consents,
  organizationSummary,
  procedureImages,
  procedures,
  procedureTemplates,
  queuePatients,
  reports,
  schedules,
  type ProcedureImage,
  type ProcedureRecord,
  type QueuePatient,
  type ReportRecord,
} from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/server";
import type { ProcedureTemplate } from "@/types/procedures";

function formatDate(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toISOString().slice(0, 10);
}

function formatTime(value?: string | null) {
  if (!value) {
    return "Not started";
  }

  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveRole(input: unknown) {
  const value = typeof input === "string" ? input.trim().toLowerCase() : "";

  if (value === "doctor") return "physician";
  if (value === "user") return "nurse";
  if (value === "physician" || value === "nurse" || value === "tech" || value === "admin") return value;

  return "nurse";
}

function fallbackOrganizationName(email: string | null | undefined) {
  const localPart = email?.split("@")[0] ?? "clinical";
  const normalized = localPart.replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim();
  return normalized ? `${normalized.charAt(0).toUpperCase()}${normalized.slice(1)} Workspace` : "Clinical Workspace";
}

type ProcedureSummaryRow = {
  id: string;
  patient_id: string | null;
  user_id: string | null;
  template_id: string | null;
  specialty: string;
  status: string;
  title: string | null;
  fields_json: Record<string, unknown> | null;
  started_at: string | null;
};

type ScheduleSummary = {
  patient_id: string | null;
  procedure_name: string;
  status: string | null;
  room: string | null;
  scheduled_at: string | null;
};

type ProcedureReportSection = { title: string; content: string };
type ProcedureReportJson = {
  summary?: string;
  physician?: string;
  sections?: ProcedureReportSection[];
};

type UserSummary = {
  id: string;
  role: string | null;
  email: string | null;
  displayName: string;
};

export type DoctorDirectoryPatient = {
  id: string;
  fullName: string;
  mrn: string;
  dob: string;
  gender: string;
  phone: string;
  address: string;
  allergies: string[];
  nextProcedure: string;
  consentStatus: "Signed" | "Pending";
  lastProcedureTitle: string;
  lastProcedureSpecialty: string;
  lastProcedureStatus: string;
  lastProcedureAt: string;
};

export type DoctorDirectoryDoctor = {
  id: string;
  name: string;
  role: "physician" | "admin" | "report_physician";
  email: string | null;
  source: "account" | "report";
  procedureCount: number;
  patients: DoctorDirectoryPatient[];
};

export type DoctorDirectoryData = {
  viewer: {
    role: string | null;
    email: string | null;
    isDoctorOrAdmin: boolean;
  };
  doctors: DoctorDirectoryDoctor[];
};

async function getSupabaseContext() {
  noStore();

  const supabase = await createClient();

  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  let { data: profile } = await supabase.from("users").select("org_id, role, email").eq("id", user.id).maybeSingle();

  if (!profile?.org_id) {
    const role = resolveRole(user.user_metadata?.role);
    const organizationName =
      (typeof user.user_metadata?.organization_name === "string" && user.user_metadata.organization_name.trim()) ||
      fallbackOrganizationName(user.email);

    const organizationInsert = await supabase
      .from("organizations")
      .insert({
        name: organizationName,
        type: "hospital",
      })
      .select("id")
      .single();

    if (!organizationInsert.error) {
      await supabase.from("users").upsert(
        {
          id: user.id,
          org_id: organizationInsert.data.id as string,
          role,
          email: user.email ?? null,
        },
        { onConflict: "id" },
      );

      const refreshed = await supabase.from("users").select("org_id, role, email").eq("id", user.id).maybeSingle();
      profile = refreshed.data ?? profile;
    }
  }

  if (!profile?.org_id) {
    return null;
  }

  return {
    supabase,
    user,
    orgId: profile.org_id as string,
    role: (profile.role as string | null) ?? null,
    email: (profile.email as string | null) ?? user.email ?? null,
  };
}

function toTitleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1).toLowerCase())
    .join(" ");
}

function toIdentityKey(value: string) {
  return value
    .toLowerCase()
    .replace(/^dr\.?\s*/i, "")
    .replace(/[^a-z0-9]/g, "");
}

function emailToDisplayName(email: string | null) {
  if (!email) {
    return "Unknown user";
  }

  const local = email.split("@").at(0) ?? email;
  const normalized = local.replace(/[._-]+/g, " ").trim();

  if (!normalized) {
    return email;
  }

  return normalized
    .split(" ")
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(" ");
}

function formatDateTime(value?: string | null) {
  if (!value) {
    return "Not started";
  }

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isReportSection(value: unknown): value is ProcedureReportSection {
  if (!value || typeof value !== "object") {
    return false;
  }

  const section = value as { title?: unknown; content?: unknown };
  return typeof section.title === "string" && typeof section.content === "string";
}

function parseReportJson(value: unknown): ProcedureReportJson {
  if (Array.isArray(value)) {
    return {
      sections: value.filter(isReportSection),
    };
  }

  if (!value || typeof value !== "object") {
    return {};
  }

  const json = value as { summary?: unknown; physician?: unknown; sections?: unknown };

  return {
    summary: typeof json.summary === "string" ? json.summary : undefined,
    physician: typeof json.physician === "string" ? json.physician : undefined,
    sections: Array.isArray(json.sections) ? json.sections.filter(isReportSection) : undefined,
  };
}

function extractPhysicianFromText(value: string | null | undefined) {
  if (!value || !value.trim()) {
    return null;
  }

  const text = value.trim();
  const lower = text.toLowerCase();
  const looksLikePhysician =
    lower.includes("dr.") ||
    lower.includes("doctor") ||
    lower.includes("physician") ||
    lower.includes("cardiologist") ||
    lower.includes("pulmonologist") ||
    lower.includes("gastroenterologist");

  if (!looksLikePhysician) {
    return null;
  }

  const parts = text.split(/\s[-\u2014]\s/).map((item) => item.trim()).filter(Boolean);
  return parts.at(-1) ?? text;
}

function extractPhysicianFromUser(user: UserSummary | undefined) {
  if (!user) {
    return null;
  }

  if (user.role && user.role !== "physician" && user.role !== "admin") {
    return null;
  }

  return user.displayName;
}

function buildLatestScheduleMap(rows: ScheduleSummary[] | null | undefined) {
  const byPatient = new Map<string, ScheduleSummary>();

  for (const row of rows ?? []) {
    const patientId = row.patient_id;
    if (!patientId) {
      continue;
    }

    const current = byPatient.get(patientId);
    const nextTs = row.scheduled_at ? new Date(row.scheduled_at).getTime() : Number.NEGATIVE_INFINITY;
    const currentTs = current?.scheduled_at ? new Date(current.scheduled_at).getTime() : Number.NEGATIVE_INFINITY;

    if (!current || nextTs >= currentTs) {
      byPatient.set(patientId, row);
    }
  }

  return byPatient;
}

function mapProcedureRow(
  row: ProcedureSummaryRow,
  options?: {
    room?: string | null;
    assignedTeam?: string[];
    attendingPhysician?: string | null;
  },
) {
  const fields = row.fields_json ?? {};
  const noteSummary =
    typeof fields.findings === "string" && fields.findings.trim().length > 0
      ? fields.findings
      : row.title ?? "Procedure note pending";

  return {
    id: row.id,
    patientId: row.patient_id ?? "",
    patientName: "Unassigned patient",
    patientMrn: "",
    title: row.title ?? "New procedure",
    specialty: row.specialty,
    status: (row.status || "draft") as ProcedureRecord["status"],
    room: options?.room?.trim() || "Procedure Room",
    startedAt: formatTime(row.started_at),
    assignedTeam: options?.assignedTeam ?? [],
    attendingPhysician: options?.attendingPhysician ?? null,
    templateId: row.template_id ?? procedureTemplates[0].id,
    noteSummary,
  } satisfies ProcedureRecord;
}

function applyPatientNames(items: ProcedureRecord[], patientMap: Map<string, { name: string; mrn: string }>) {
  return items.map((item) => ({
    ...item,
    patientName: patientMap.get(item.patientId)?.name ?? item.patientName,
    patientMrn: patientMap.get(item.patientId)?.mrn ?? item.patientMrn ?? "",
  }));
}

function buildUserMap(rows: Array<{ id: string; role: string | null; email: string | null }> | null | undefined) {
  const map = new Map<string, UserSummary>();

  for (const row of rows ?? []) {
    map.set(row.id, {
      id: row.id,
      role: row.role,
      email: row.email,
      displayName: emailToDisplayName(row.email),
    });
  }

  return map;
}

function resolveProcedureStaff(
  procedureIds: string[],
  assignments: Array<{ procedure_id: string | null; user_id: string | null; role: string | null }> | null | undefined,
  userMap: Map<string, UserSummary>,
  procedureUserMap: Map<string, string | null>,
  reportPhysicianMap: Map<string, string>,
) {
  const infoMap = new Map<string, { team: string[]; physician: string | null }>();
  const dedupeMap = new Map<string, Set<string>>();

  for (const procedureId of procedureIds) {
    infoMap.set(procedureId, { team: [], physician: null });
    dedupeMap.set(procedureId, new Set());
  }

  for (const assignment of assignments ?? []) {
    const procedureId = assignment.procedure_id;

    if (!procedureId || !infoMap.has(procedureId)) {
      continue;
    }

    const info = infoMap.get(procedureId)!;
    const dedupe = dedupeMap.get(procedureId)!;
    const user = assignment.user_id ? userMap.get(assignment.user_id) : undefined;
    const roleText = (assignment.role ?? "").trim();
    const label = roleText || (user ? `${toTitleCase(user.role ?? "Team")} - ${user.displayName}` : "Assigned team member");

    if (!dedupe.has(label)) {
      info.team.push(label);
      dedupe.add(label);
    }

    if (!info.physician) {
      info.physician = extractPhysicianFromText(roleText) ?? extractPhysicianFromUser(user);
    }
  }

  for (const procedureId of procedureIds) {
    const info = infoMap.get(procedureId)!;

    if (!info.physician) {
      const procedureUserId = procedureUserMap.get(procedureId);
      const procedureUser = procedureUserId ? userMap.get(procedureUserId) : undefined;
      info.physician = extractPhysicianFromUser(procedureUser) ?? reportPhysicianMap.get(procedureId) ?? null;
    }

    if (info.team.length === 0 && info.physician) {
      info.team = [`Attending physician - ${info.physician}`];
    }
  }

  return infoMap;
}

function mapPatientRow(
  row: {
    id: string;
    mrn: string;
    full_name: string;
    dob: string | null;
    gender: string | null;
    phone?: string | null;
    address?: string | null;
    allergies?: string[] | null;
  },
  schedule?: { procedure_name: string; status: string | null; room?: string | null } | null,
  consent?: { status: string | null } | null,
) {
  return {
    id: row.id,
    fullName: row.full_name,
    mrn: row.mrn,
    dob: formatDate(row.dob),
    gender: row.gender ?? "Unknown",
    phone: row.phone ?? "",
    address: row.address ?? "",
    allergies: row.allergies ?? [],
    specialty: schedule?.procedure_name?.split(" ").at(-1) ?? "General",
    nextProcedure: schedule?.procedure_name ?? "No procedure scheduled",
    consentStatus: consent?.status === "Signed" ? "Signed" : "Pending",
    emrSyncStatus: "Synced",
  } satisfies QueuePatient;
}

function toTemplate(input: { id: string; name: string; specialty: string; fields_json: unknown }): ProcedureTemplate | null {
  if (!Array.isArray(input.fields_json)) {
    return null;
  }

  return {
    id: input.id,
    name: input.name,
    specialty: input.specialty,
    fields_json: input.fields_json as ProcedureTemplate["fields_json"],
  };
}

export async function getLandingData() {
  return {
    organizationSummary,
    throughput: analyticsSummary.throughput,
    procedures,
    templates: procedureTemplates,
    patients: queuePatients,
    schedules,
    consents,
  };
}

export async function getDashboardProcedures() {
  noStore();

  const context = await getSupabaseContext();

  if (!context) {
    return procedures;
  }

  const { supabase, orgId } = context;
  const { data: procedureRows, error } = await supabase
    .from("procedures")
    .select("id, patient_id, user_id, template_id, specialty, status, title, fields_json, started_at")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return [];
  }

  if (!procedureRows?.length) {
    return [];
  }

  const procedureIds = procedureRows.map((item) => item.id as string);
  const patientIds = procedureRows.map((item) => item.patient_id).filter(Boolean) as string[];
  const [patientRowsResult, scheduleRowsResult, assignmentRowsResult, reportRowsResult] = await Promise.all([
    patientIds.length ? supabase.from("patients").select("id, full_name, mrn").in("id", patientIds) : Promise.resolve({ data: [] }),
    patientIds.length
      ? supabase.from("schedules").select("patient_id, procedure_name, status, room, scheduled_at").eq("org_id", orgId).in("patient_id", patientIds)
      : Promise.resolve({ data: [] }),
    supabase.from("staff_assignments").select("procedure_id, user_id, role, assigned_at").in("procedure_id", procedureIds),
    supabase.from("reports").select("procedure_id, report_json").in("procedure_id", procedureIds),
  ]);

  const patientRows = patientRowsResult.data ?? [];
  const scheduleRows = scheduleRowsResult.data as ScheduleSummary[] | null;
  const assignmentRows = assignmentRowsResult.data ?? [];
  const reportRows = reportRowsResult.data ?? [];
  const patientMap = new Map(
    patientRows.map((item) => [
      item.id as string,
      { name: item.full_name as string, mrn: (item.mrn as string | null) ?? "" },
    ]),
  );
  const scheduleMap = buildLatestScheduleMap(scheduleRows ?? []);
  const reportPhysicianMap = new Map(
    reportRows
      .map((row) => [row.procedure_id as string | null, parseReportJson(row.report_json).physician] as const)
      .filter((item): item is [string, string] => Boolean(item[0]) && Boolean(item[1])),
  );
  const procedureUserMap = new Map(procedureRows.map((item) => [item.id as string, (item.user_id as string | null) ?? null]));

  const userIds = Array.from(
    new Set(
      [...procedureRows.map((item) => item.user_id as string | null), ...assignmentRows.map((item) => item.user_id as string | null)].filter(
        Boolean,
      ) as string[],
    ),
  );
  const usersResult = userIds.length
    ? await supabase.from("users").select("id, role, email").in("id", userIds)
    : { data: [] as Array<{ id: string; role: string | null; email: string | null }> };
  const userMap = buildUserMap(usersResult.data);
  const staffInfoMap = resolveProcedureStaff(procedureIds, assignmentRows, userMap, procedureUserMap, reportPhysicianMap);

  return applyPatientNames(
    procedureRows.map((row) => {
      const staff = staffInfoMap.get(row.id as string);
      const room = row.patient_id ? (scheduleMap.get(row.patient_id)?.room ?? null) : null;

      return mapProcedureRow(row as ProcedureSummaryRow, {
        room,
        assignedTeam: staff?.team ?? [],
        attendingPhysician: staff?.physician ?? null,
      });
    }),
    patientMap,
  );
}

export async function getProcedureById(id: string) {
  noStore();

  const context = await getSupabaseContext();

  if (context) {
    const { supabase, orgId } = context;
    const { data: row } = await supabase
      .from("procedures")
      .select("id, org_id, patient_id, user_id, template_id, specialty, status, title, fields_json, started_at")
      .eq("org_id", orgId)
      .eq("id", id)
      .maybeSingle();

    if (row) {
      const [patientRowResult, scheduleRowResult, templateRowResult, imageRowsResult, reportRowResult, assignmentRowsResult] = await Promise.all([
        row.patient_id
          ? supabase
              .from("patients")
              .select("id, mrn, full_name, dob, gender, phone, address, allergies")
              .eq("org_id", orgId)
              .eq("id", row.patient_id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        row.patient_id
          ? supabase
              .from("schedules")
              .select("procedure_name, status, room, scheduled_at")
              .eq("org_id", orgId)
              .eq("patient_id", row.patient_id)
              .order("scheduled_at", { ascending: false })
              .limit(1)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        row.template_id
          ? supabase.from("templates").select("id, name, specialty, fields_json").eq("id", row.template_id).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("procedure_images").select("id, storage_url").eq("procedure_id", id),
        supabase.from("reports").select("id, pdf_url, report_json").eq("procedure_id", id).maybeSingle(),
        supabase.from("staff_assignments").select("procedure_id, user_id, role, assigned_at").eq("procedure_id", id),
      ]);

      const reportJson = parseReportJson(reportRowResult.data?.report_json);
      const reportPhysicianMap = new Map<string, string>();
      if (reportJson.physician) {
        reportPhysicianMap.set(id, reportJson.physician);
      }

      const procedureUserMap = new Map([[id, (row.user_id as string | null) ?? null]]);
      const assignmentRows = assignmentRowsResult.data ?? [];
      const userIds = Array.from(
        new Set([row.user_id as string | null, ...assignmentRows.map((item) => item.user_id as string | null)].filter(Boolean) as string[]),
      );
      const usersResult = userIds.length
        ? await supabase.from("users").select("id, role, email").in("id", userIds)
        : { data: [] as Array<{ id: string; role: string | null; email: string | null }> };
      const userMap = buildUserMap(usersResult.data);
      const staffInfo = resolveProcedureStaff([id], assignmentRows, userMap, procedureUserMap, reportPhysicianMap).get(id);

      const procedure = mapProcedureRow(row as ProcedureSummaryRow, {
        room: scheduleRowResult.data?.room ?? null,
        assignedTeam: staffInfo?.team ?? [],
        attendingPhysician: staffInfo?.physician ?? reportJson.physician ?? null,
      });
      let patient: QueuePatient = {
        id: row.patient_id ?? "unassigned",
        fullName: "Unassigned patient",
        mrn: "",
        dob: "Not available",
        gender: "Unknown",
        phone: "",
        address: "",
        allergies: [],
        specialty: row.specialty,
        nextProcedure: "No procedure scheduled",
        consentStatus: "Pending",
        emrSyncStatus: "Synced",
      };
      let template: ProcedureTemplate = {
        id: row.template_id ?? "template-missing",
        name: row.title ?? "Procedure template",
        specialty: row.specialty,
        fields_json: [],
      };
      let images: ProcedureImage[] = [];
      let report: ReportRecord = {
        id: `rep-${id}`,
        procedureId: id,
        pdfUrl: null,
        summary: procedure.noteSummary,
        physician: procedure.attendingPhysician ?? null,
        sections: [{ title: "Findings", content: procedure.noteSummary }],
      };

      const patientRow = patientRowResult.data;
      const scheduleRow = scheduleRowResult.data;
      if (patientRow) {
        patient = mapPatientRow(
          patientRow,
          scheduleRow
            ? {
                procedure_name: scheduleRow.procedure_name as string,
                status: (scheduleRow.status as string | null) ?? null,
                room: (scheduleRow.room as string | null) ?? null,
              }
            : undefined,
        );
        procedure.patientName = patient.fullName;
        procedure.patientMrn = patient.mrn;
      }

      const parsedTemplate = templateRowResult.data ? toTemplate(templateRowResult.data) : null;
      if (parsedTemplate) {
        template = parsedTemplate;
      }

      images = (imageRowsResult.data ?? []).map((item, index) => ({
        id: item.id as string,
        procedureId: id,
        filename: `image-${index + 1}.png`,
        storageUrl: item.storage_url as string,
      }));

      const reportRow = reportRowResult.data;

      if (reportRow) {
        report = {
          id: reportRow.id as string,
          procedureId: id,
          pdfUrl: (reportRow.pdf_url as string | null) ?? null,
          summary: reportJson.summary ?? procedure.noteSummary,
          physician: reportJson.physician ?? procedure.attendingPhysician ?? null,
          sections:
            reportJson.sections && reportJson.sections.length
              ? reportJson.sections
              : [{ title: "Findings", content: procedure.noteSummary }],
        };
      } else {
        report = {
          id: `rep-${id}`,
          procedureId: id,
          pdfUrl: null,
          summary: procedure.noteSummary,
          physician: procedure.attendingPhysician ?? null,
          sections: [{ title: "Findings", content: procedure.noteSummary }],
        };
      }

      return {
        procedure,
        template,
        patient,
        images,
        report,
        initialFields: (row.fields_json ?? {}) as Record<string, string>,
      };
    }

    notFound();
  }

  const procedure = procedures.find((item) => item.id === id);

  if (!procedure) {
    notFound();
  }

  return {
    procedure,
    template: procedureTemplates.find((item) => item.id === procedure.templateId) ?? procedureTemplates[0],
    patient: queuePatients.find((item) => item.id === procedure.patientId) ?? queuePatients[0],
    images: procedureImages.filter((item) => item.procedureId === id),
    report: reports.find((item) => item.procedureId === id) ?? reports[0],
    initialFields: {},
  };
}

export async function getPatients() {
  noStore();

  const context = await getSupabaseContext();

  if (!context) {
    return queuePatients;
  }

  const { supabase, orgId } = context;
  const { data: patientRows, error } = await supabase
    .from("patients")
    .select("id, mrn, full_name, dob, gender, phone, address, allergies")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return [];
  }

  if (!patientRows?.length) {
    return [];
  }

  const patientIds = patientRows.map((item) => item.id as string);
  const { data: scheduleRows } = await supabase
    .from("schedules")
    .select("patient_id, procedure_name, status, room, scheduled_at")
    .eq("org_id", orgId)
    .in("patient_id", patientIds);
  const { data: consentRows } = await supabase.from("consents").select("patient_id, status").in("patient_id", patientIds);

  const scheduleMap = buildLatestScheduleMap(scheduleRows as ScheduleSummary[] | null);
  const consentMap = new Map((consentRows ?? []).map((item) => [item.patient_id as string, { status: item.status as string | null }]));

  return patientRows.map((item) => {
    const schedule = scheduleMap.get(item.id as string);
    return mapPatientRow(
      item,
      schedule
        ? {
            procedure_name: schedule.procedure_name,
            status: schedule.status,
            room: schedule.room,
          }
        : undefined,
      consentMap.get(item.id as string),
    );
  });
}

export async function getPatientById(id: string) {
  noStore();

  const context = await getSupabaseContext();

  if (context) {
    const { supabase, orgId } = context;
    const { data: patientRow } = await supabase
      .from("patients")
      .select("id, mrn, full_name, dob, gender, phone, address, allergies")
      .eq("org_id", orgId)
      .eq("id", id)
      .maybeSingle();

    if (patientRow) {
      const [scheduleRowResult, consentRowsResult, procedureRowsResult] = await Promise.all([
        supabase
          .from("schedules")
          .select("procedure_name, status, room, scheduled_at")
          .eq("patient_id", id)
          .eq("org_id", orgId)
          .order("scheduled_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("consents").select("id, status, signed_at, pdf_url").eq("patient_id", id).order("signed_at", { ascending: false }),
        supabase
          .from("procedures")
          .select("id, patient_id, user_id, template_id, specialty, status, title, fields_json, started_at")
          .eq("org_id", orgId)
          .eq("patient_id", id)
          .order("created_at", { ascending: false }),
      ]);

      const scheduleRow = scheduleRowResult.data;
      const consentRows = consentRowsResult.data ?? [];
      const procedureRows = (procedureRowsResult.data ?? []) as ProcedureSummaryRow[];
      const procedureIds = procedureRows.map((row) => row.id);

      const [reportRowsResult, assignmentRowsResult, imageRowsResult] = await Promise.all([
        procedureIds.length
          ? supabase.from("reports").select("procedure_id, report_json").in("procedure_id", procedureIds)
          : Promise.resolve({ data: [] }),
        procedureIds.length
          ? supabase.from("staff_assignments").select("procedure_id, user_id, role, assigned_at").in("procedure_id", procedureIds)
          : Promise.resolve({ data: [] }),
        procedureIds.length
          ? supabase.from("procedure_images").select("id, procedure_id, storage_url").in("procedure_id", procedureIds)
          : Promise.resolve({ data: [] }),
      ]);

      const reportRows = reportRowsResult.data ?? [];
      const assignmentRows = assignmentRowsResult.data ?? [];
      const imageRows = imageRowsResult.data ?? [];
      const reportPhysicianMap = new Map(
        reportRows
          .map((row) => [row.procedure_id as string | null, parseReportJson(row.report_json).physician] as const)
          .filter((item): item is [string, string] => Boolean(item[0]) && Boolean(item[1])),
      );
      const procedureUserMap = new Map(procedureRows.map((row) => [row.id, row.user_id]));
      const userIds = Array.from(
        new Set([...procedureRows.map((row) => row.user_id), ...assignmentRows.map((row) => row.user_id)].filter(Boolean) as string[]),
      );
      const usersResult = userIds.length
        ? await supabase.from("users").select("id, role, email").in("id", userIds)
        : { data: [] as Array<{ id: string; role: string | null; email: string | null }> };
      const userMap = buildUserMap(usersResult.data);
      const staffInfoMap = resolveProcedureStaff(procedureIds, assignmentRows, userMap, procedureUserMap, reportPhysicianMap);

      const procedureList = procedureRows.map((row) => {
        const staff = staffInfoMap.get(row.id);
        const procedure = mapProcedureRow(row, {
          room: scheduleRow?.room ?? null,
          assignedTeam: staff?.team ?? [],
          attendingPhysician: staff?.physician ?? null,
        });

        procedure.patientName = patientRow.full_name as string;
        procedure.patientMrn = patientRow.mrn as string;
        return procedure;
      });

      return {
        patient: mapPatientRow(
          patientRow,
          scheduleRow
            ? {
                procedure_name: scheduleRow.procedure_name as string,
                status: (scheduleRow.status as string | null) ?? null,
                room: (scheduleRow.room as string | null) ?? null,
              }
            : undefined,
        ),
        procedures: procedureList,
        consents:
          consentRows.map((item) => ({
            id: item.id as string,
            patientName: patientRow.full_name as string,
            formName: item.pdf_url ? "Uploaded consent" : "Procedure consent",
            status: item.status === "Signed" ? "Signed" : "Pending",
            signedAt: item.signed_at ? formatTime(item.signed_at as string) : "Awaiting signature",
          })) || [],
        images: imageRows.map((item, index) => ({
          id: item.id as string,
          procedureId: item.procedure_id as string,
          filename: `image-${index + 1}.png`,
          storageUrl: item.storage_url as string,
        })),
      };
    }

    notFound();
  }

  const patient = queuePatients.find((item) => item.id === id);

  if (!patient) {
    notFound();
  }

  return {
    patient,
    procedures: procedures.filter((item) => item.patientId === id),
    consents: consents.filter((item) => item.patientName === patient.fullName),
    images: procedureImages.filter((item) => procedures.some((procedure) => procedure.patientId === id && procedure.id === item.procedureId)),
  };
}

export async function getDoctorDirectoryData(): Promise<DoctorDirectoryData> {
  noStore();

  const context = await getSupabaseContext();

  if (!context) {
    return {
      viewer: {
        role: null,
        email: null,
        isDoctorOrAdmin: false,
      },
      doctors: [],
    };
  }

  const { supabase, orgId, role, email } = context;
  const [doctorRowsResult, procedureRowsResult] = await Promise.all([
    supabase
      .from("users")
      .select("id, role, email")
      .eq("org_id", orgId)
      .in("role", ["physician", "admin"])
      .order("created_at", { ascending: false }),
    supabase
      .from("procedures")
      .select("id, patient_id, user_id, title, specialty, status, started_at, created_at")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false }),
  ]);

  const doctorRows = (doctorRowsResult.data ?? []) as Array<{ id: string; role: string | null; email: string | null }>;
  const procedureRows = (procedureRowsResult.data ?? []) as Array<{
    id: string;
    patient_id: string | null;
    user_id: string | null;
    title: string | null;
    specialty: string;
    status: string;
    started_at: string | null;
    created_at: string | null;
  }>;

  const procedureIds = procedureRows.map((row) => row.id);
  const patientIds = Array.from(new Set(procedureRows.map((row) => row.patient_id).filter(Boolean) as string[]));

  const [patientRowsResult, scheduleRowsResult, consentRowsResult, reportRowsResult, assignmentRowsResult] = await Promise.all([
    patientIds.length
      ? supabase.from("patients").select("id, mrn, full_name, dob, gender, phone, address, allergies").eq("org_id", orgId).in("id", patientIds)
      : Promise.resolve({ data: [] }),
    patientIds.length
      ? supabase.from("schedules").select("patient_id, procedure_name, status, room, scheduled_at").eq("org_id", orgId).in("patient_id", patientIds)
      : Promise.resolve({ data: [] }),
    patientIds.length
      ? supabase.from("consents").select("patient_id, status, signed_at").in("patient_id", patientIds).order("signed_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    procedureIds.length
      ? supabase.from("reports").select("procedure_id, report_json").in("procedure_id", procedureIds)
      : Promise.resolve({ data: [] }),
    procedureIds.length
      ? supabase.from("staff_assignments").select("procedure_id, user_id, role, assigned_at").in("procedure_id", procedureIds)
      : Promise.resolve({ data: [] }),
  ]);

  const patientRows = (patientRowsResult.data ?? []) as Array<{
    id: string;
    mrn: string;
    full_name: string;
    dob: string | null;
    gender: string | null;
    phone: string | null;
    address: string | null;
    allergies: string[] | null;
  }>;
  const scheduleRows = (scheduleRowsResult.data ?? []) as ScheduleSummary[];
  const consentRows = (consentRowsResult.data ?? []) as Array<{ patient_id: string | null; status: string | null; signed_at: string | null }>;
  const reportRows = (reportRowsResult.data ?? []) as Array<{ procedure_id: string | null; report_json: unknown }>;
  const assignmentRows = (assignmentRowsResult.data ?? []) as Array<{
    procedure_id: string | null;
    user_id: string | null;
    role: string | null;
    assigned_at?: string | null;
  }>;

  const scheduleMap = buildLatestScheduleMap(scheduleRows);
  const consentMap = new Map<string, { status: string | null }>();
  for (const consent of consentRows) {
    if (!consent.patient_id || consentMap.has(consent.patient_id)) {
      continue;
    }
    consentMap.set(consent.patient_id, { status: consent.status });
  }

  const patientMap = new Map(
    patientRows.map((patient) => [
      patient.id,
      {
        id: patient.id,
        fullName: patient.full_name,
        mrn: patient.mrn,
        dob: formatDate(patient.dob),
        gender: patient.gender ?? "Unknown",
        phone: patient.phone ?? "",
        address: patient.address ?? "",
        allergies: patient.allergies ?? [],
        nextProcedure: scheduleMap.get(patient.id)?.procedure_name ?? "No procedure scheduled",
        consentStatus: consentMap.get(patient.id)?.status === "Signed" ? ("Signed" as const) : ("Pending" as const),
      },
    ]),
  );

  const accountUserMap = buildUserMap(doctorRows);
  const accountDoctorIds = new Set(Array.from(accountUserMap.keys()));
  const procedureUserMap = new Map(procedureRows.map((row) => [row.id, row.user_id]));
  const reportPhysicianMap = new Map(
    reportRows
      .map((row) => [row.procedure_id as string | null, parseReportJson(row.report_json).physician] as const)
      .filter((row): row is [string, string] => Boolean(row[0]) && Boolean(row[1])),
  );
  const procedureStaffMap = resolveProcedureStaff(procedureIds, assignmentRows, accountUserMap, procedureUserMap, reportPhysicianMap);

  const procedureDoctorIdsMap = new Map<string, Set<string>>();
  for (const row of procedureRows) {
    const set = new Set<string>();
    if (row.user_id && accountDoctorIds.has(row.user_id)) {
      set.add(row.user_id);
    }
    procedureDoctorIdsMap.set(row.id, set);
  }
  for (const assignment of assignmentRows) {
    if (!assignment.procedure_id || !assignment.user_id || !accountDoctorIds.has(assignment.user_id)) {
      continue;
    }
    const set = procedureDoctorIdsMap.get(assignment.procedure_id) ?? new Set<string>();
    set.add(assignment.user_id);
    procedureDoctorIdsMap.set(assignment.procedure_id, set);
  }

  const accountDoctorPatients = new Map<string, Map<string, DoctorDirectoryPatient>>();
  const accountDoctorProcedureCounts = new Map<string, Set<string>>();
  for (const doctorId of accountDoctorIds) {
    accountDoctorPatients.set(doctorId, new Map());
    accountDoctorProcedureCounts.set(doctorId, new Set());
  }

  const upsertPatient = (
    target: Map<string, DoctorDirectoryPatient>,
    patientDetail: DoctorDirectoryPatient,
    procedureTimestamp: number,
  ) => {
    const existing = target.get(patientDetail.id);
    const parsedExistingTs = existing ? new Date(existing.lastProcedureAt).getTime() : Number.NEGATIVE_INFINITY;
    const existingTs = Number.isFinite(parsedExistingTs) ? parsedExistingTs : Number.NEGATIVE_INFINITY;
    if (!existing || procedureTimestamp >= existingTs) {
      target.set(patientDetail.id, patientDetail);
    }
  };

  const reportOnlyDoctors = new Map<string, { name: string; patients: Map<string, DoctorDirectoryPatient>; procedures: Set<string> }>();
  const accountNameKeys = new Set(Array.from(accountUserMap.values()).map((row) => toIdentityKey(row.displayName)));

  for (const procedure of procedureRows) {
    if (!procedure.patient_id) {
      continue;
    }

    const patient = patientMap.get(procedure.patient_id);
    if (!patient) {
      continue;
    }

    const procedureTimestamp = new Date(procedure.started_at ?? procedure.created_at ?? 0).getTime();
    const patientDetail: DoctorDirectoryPatient = {
      ...patient,
      lastProcedureTitle: procedure.title ?? "Procedure",
      lastProcedureSpecialty: procedure.specialty,
      lastProcedureStatus: procedure.status,
      lastProcedureAt: formatDateTime(procedure.started_at ?? procedure.created_at),
    };

    const accountDoctorIdsForProcedure = procedureDoctorIdsMap.get(procedure.id) ?? new Set<string>();
    for (const doctorId of accountDoctorIdsForProcedure) {
      const patientBucket = accountDoctorPatients.get(doctorId);
      if (!patientBucket) {
        continue;
      }

      upsertPatient(patientBucket, patientDetail, procedureTimestamp);
      accountDoctorProcedureCounts.get(doctorId)?.add(procedure.id);
    }

    const reportPhysician = reportPhysicianMap.get(procedure.id);
    if (reportPhysician && !accountNameKeys.has(toIdentityKey(reportPhysician))) {
      const existing = reportOnlyDoctors.get(reportPhysician) ?? {
        name: reportPhysician,
        patients: new Map<string, DoctorDirectoryPatient>(),
        procedures: new Set<string>(),
      };
      upsertPatient(existing.patients, patientDetail, procedureTimestamp);
      existing.procedures.add(procedure.id);
      reportOnlyDoctors.set(reportPhysician, existing);
    }
  }

  const accountDoctors: DoctorDirectoryDoctor[] = doctorRows.map((doctor) => {
    const info = accountUserMap.get(doctor.id);
    const staffRole = Array.from(procedureStaffMap.values())
      .find((item) => item.physician && toIdentityKey(item.physician) === toIdentityKey(info?.displayName ?? ""))?.physician;

    const patients = Array.from(accountDoctorPatients.get(doctor.id)?.values() ?? []).sort((a, b) =>
      a.fullName.localeCompare(b.fullName),
    );
    const procedureCount = accountDoctorProcedureCounts.get(doctor.id)?.size ?? 0;

    return {
      id: doctor.id,
      name: staffRole ?? info?.displayName ?? emailToDisplayName(doctor.email),
      role: doctor.role === "admin" ? "admin" : "physician",
      email: doctor.email ?? null,
      source: "account",
      procedureCount,
      patients,
    };
  });

  const reportDoctors: DoctorDirectoryDoctor[] = Array.from(reportOnlyDoctors.values()).map((doctor) => ({
    id: `report:${doctor.name}`,
    name: doctor.name,
    role: "report_physician",
    email: null,
    source: "report",
    procedureCount: doctor.procedures.size,
    patients: Array.from(doctor.patients.values()).sort((a, b) => a.fullName.localeCompare(b.fullName)),
  }));

  const doctors = [...accountDoctors, ...reportDoctors].sort((a, b) => {
    if (b.patients.length !== a.patients.length) {
      return b.patients.length - a.patients.length;
    }
    return a.name.localeCompare(b.name);
  });

  return {
    viewer: {
      role,
      email,
      isDoctorOrAdmin: role === "physician" || role === "admin",
    },
    doctors,
  };
}

export async function getDoctorById(id: string) {
  noStore();

  const data = await getDoctorDirectoryData();
  const doctor = data.doctors.find((item) => item.id === id);

  if (!doctor) {
    notFound();
  }

  return {
    viewer: data.viewer,
    doctor,
  };
}

export async function getProcedureWizardData() {
  noStore();

  const [patients] = await Promise.all([getPatients()]);
  const context = await getSupabaseContext();

  if (!context) {
    return {
      patients,
      templates: procedureTemplates,
    };
  }

  const { supabase, orgId } = context;
  const { data: templateRows } = await supabase
    .from("templates")
    .select("id, name, specialty, fields_json")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });

  const templates = (templateRows ?? [])
    .map((item) => toTemplate(item))
    .filter((item): item is ProcedureTemplate => Boolean(item));

  return {
    patients,
    templates,
  };
}

export async function getAnalyticsData() {
  noStore();

  const context = await getSupabaseContext();

  if (!context) {
    return analyticsSummary;
  }

  const { supabase, orgId } = context;

  const [proceduresResult, qualityResult, billingResult] = await Promise.all([
    supabase
      .from("procedures")
      .select("id, status, created_at, started_at, completed_at")
      .eq("org_id", orgId),
    supabase.from("quality_metrics").select("score, grade, created_at"),
    supabase.from("billing_codes").select("id, confidence"),
  ]);

  const proceduresRows = proceduresResult.data ?? [];
  const qualityRows = qualityResult.data ?? [];
  const billingRows = billingResult.data ?? [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEpoch = today.getTime();

  const proceduresToday = proceduresRows.filter((item) => {
    const timestamp = item.created_at ? new Date(item.created_at).getTime() : 0;
    return timestamp >= todayEpoch;
  }).length;

  const completed = proceduresRows.filter((item) => (item.status ?? "").toLowerCase() === "completed").length;
  const completionRate = proceduresRows.length > 0 ? (completed / proceduresRows.length) * 100 : 0;

  const documentedDurations = proceduresRows
    .map((item) => {
      if (!item.started_at || !item.completed_at) {
        return null;
      }

      const start = new Date(item.started_at).getTime();
      const end = new Date(item.completed_at).getTime();

      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
        return null;
      }

      return (end - start) / 60000;
    })
    .filter((value): value is number => typeof value === "number");

  const avgDocMinutes =
    documentedDurations.length > 0
      ? documentedDurations.reduce((sum, value) => sum + value, 0) / documentedDurations.length
      : 0;

  const acceptedBilling = billingRows.filter((item) => (item.confidence ?? 0) >= 0.8).length;
  const billingAcceptanceRate = billingRows.length > 0 ? (acceptedBilling / billingRows.length) * 100 : 0;

  const qualityScores = qualityRows
    .map((item) => Number(item.score ?? 0))
    .filter((value) => Number.isFinite(value) && value > 0);
  const avgQualityScore =
    qualityScores.length > 0
      ? qualityScores.reduce((sum, value) => sum + value, 0) / qualityScores.length
      : completionRate;

  const qualityGrade =
    avgQualityScore >= 90 ? "A" : avgQualityScore >= 80 ? "B" : avgQualityScore >= 70 ? "C" : "D";

  const lastFiveDays = Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (4 - index));
    return date;
  });

  const chart = lastFiveDays.map((date) => {
    const dayStart = date.getTime();
    const dayEnd = dayStart + 24 * 60 * 60 * 1000;

    const dayVolume = proceduresRows.filter((item) => {
      const timestamp = item.created_at ? new Date(item.created_at).getTime() : 0;
      return timestamp >= dayStart && timestamp < dayEnd;
    }).length;

    const dayQualityValues = qualityRows
      .map((item) => {
        const timestamp = item.created_at ? new Date(item.created_at).getTime() : 0;
        const score = Number(item.score ?? 0);
        if (timestamp >= dayStart && timestamp < dayEnd && Number.isFinite(score) && score > 0) {
          return score;
        }
        return null;
      })
      .filter((value): value is number => typeof value === "number");

    const dayQuality =
      dayQualityValues.length > 0
        ? Math.round(dayQualityValues.reduce((sum, value) => sum + value, 0) / dayQualityValues.length)
        : Math.round(avgQualityScore || 0);

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      volume: dayVolume,
      quality: dayQuality,
    };
  });

  return {
    throughput: [
      { label: "Procedures today", value: String(proceduresToday), change: "Live from your org data" },
      { label: "Avg. doc time", value: `${avgDocMinutes > 0 ? avgDocMinutes.toFixed(1) : "0.0"} min`, change: "From completed procedures" },
      { label: "Completion rate", value: `${completionRate.toFixed(1)}%`, change: "Based on current case statuses" },
      { label: "Billing acceptance", value: `${billingAcceptanceRate.toFixed(0)}%`, change: "Confidence >= 0.80" },
    ],
    chart,
    qualityScore: {
      grade: qualityGrade,
      score: Number(avgQualityScore.toFixed(1)),
      breakdown: [
        `${proceduresRows.length} total procedures`,
        `${completed} marked completed`,
        `${qualityRows.length} quality records`,
        `${billingRows.length} billing suggestions`,
      ],
    },
  };
}
