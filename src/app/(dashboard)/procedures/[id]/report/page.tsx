import { getProcedureById } from "@/lib/data";

export default async function ProcedureReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { report, procedure } = await getProcedureById(id);

  return (
    <section className="fade-rise rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Report Preview</p>
      <h1 className="headline-font mt-2 text-4xl font-bold tracking-tight text-slate-950">Generated procedure report</h1>
      <p className="mt-2 text-sm text-slate-500">Attending physician: {report.physician ?? procedure.attendingPhysician ?? "Not assigned"}</p>
      <p className="mt-4 rounded-3xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">{report.summary}</p>

      <div className="mt-6 space-y-4">
        {report.sections.map((section) => (
          <div key={section.title} className="tile-hover rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{section.content}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
