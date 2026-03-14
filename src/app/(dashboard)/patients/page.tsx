import { PatientDirectory } from "@/components/patients/patient-directory";
import { getPatients } from "@/lib/data";

export default async function PatientsPage() {
  const patients = await getPatients();

  return <PatientDirectory patients={patients} />;
}
