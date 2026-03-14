import Link from "next/link";

import { PatientDetailEditor } from "@/components/patients/patient-detail-editor";
import { getPatientById } from "@/lib/data";

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { patient, procedures, consents, images } = await getPatientById(id);

  return (
    <div className="fade-rise space-y-6">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Patient Detail</p>
        <h1 className="headline-font mt-2 text-4xl font-bold tracking-tight text-slate-950">{patient.fullName}</h1>
        <p className="mt-3 text-sm text-slate-500">
          {patient.mrn} • DOB {patient.dob} • {patient.gender} • {patient.specialty}
        </p>
      </section>

      <PatientDetailEditor patient={patient} />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
          <h2 className="text-xl font-semibold text-slate-900">Procedure history</h2>
          <div className="mt-5 space-y-4">
            {procedures.map((procedure) => (
              <div key={procedure.id} className="tile-hover rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <Link href={`/dashboard/procedures/${procedure.id}`} className="font-semibold text-slate-900 hover:text-[#7b1cff]">
                  {procedure.title}
                </Link>
                <div className="mt-1 text-sm text-slate-500">
                  {procedure.specialty} • {procedure.startedAt} • {procedure.status}
                  {procedure.attendingPhysician ? ` • Dr: ${procedure.attendingPhysician}` : ""}
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{procedure.noteSummary}</p>
                <div className="mt-4 flex gap-4 text-sm">
                  <Link href={`/dashboard/procedures/${procedure.id}`} className="font-medium text-[#7b1cff]">
                    Open procedure
                  </Link>
                  <Link href={`/dashboard/procedures/${procedure.id}/report`} className="font-medium text-slate-600 hover:text-[#7b1cff]">
                    View report
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
          <h2 className="text-xl font-semibold text-slate-900">Consent records</h2>
          <div className="mt-5 space-y-4">
            {consents.map((consent) => (
              <div key={consent.id} className="tile-hover rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold text-slate-900">{consent.formName}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {consent.status} • {consent.signedAt}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <h2 className="text-xl font-semibold text-slate-900">Patient image history</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.length ? (
            images.map((image) => (
              <div key={image.id} className="tile-hover overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.storageUrl} alt={image.filename} className="h-44 w-full object-cover" />
                <div className="p-4">
                  <div className="text-sm font-medium text-slate-900">{image.filename}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              No patient images are linked yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
