export type FhirPatientPayload = {
  identifier?: Array<{ value?: string }>;
  name?: Array<{ given?: string[]; family?: string }>;
  birthDate?: string;
  gender?: string;
  address?: Array<{ line?: string[]; city?: string; state?: string }>;
  telecom?: Array<{ value?: string }>;
};

export function mapFhirPatient(payload: FhirPatientPayload) {
  const identifier = payload.identifier?.[0]?.value ?? "UNKNOWN-MRN";
  const nameNode = payload.name?.[0];
  const fullName = [nameNode?.given?.join(" "), nameNode?.family].filter(Boolean).join(" ");
  const address = payload.address?.[0]
    ? [payload.address[0].line?.join(" "), payload.address[0].city, payload.address[0].state]
        .filter(Boolean)
        .join(", ")
    : null;

  return {
    mrn: identifier,
    full_name: fullName || "Unknown Patient",
    dob: payload.birthDate ?? null,
    gender: payload.gender ?? null,
    address,
    phone: payload.telecom?.[0]?.value ?? null,
  };
}
