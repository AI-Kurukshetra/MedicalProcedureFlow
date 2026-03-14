import { ProcedureWorkspace } from "@/components/procedures/procedure-workspace";
import { getProcedureById } from "@/lib/data";

export default async function ProcedureDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { procedure, template, patient, images, initialFields } = await getProcedureById(id);

  return (
    <ProcedureWorkspace
      procedure={procedure}
      template={template}
      patient={patient}
      images={images}
      initialFields={initialFields}
    />
  );
}
