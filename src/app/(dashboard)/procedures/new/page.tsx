import { NewProcedureWizard } from "@/components/procedures/new-procedure-wizard";
import { getProcedureWizardData } from "@/lib/data";

export default async function NewProcedurePage() {
  const data = await getProcedureWizardData();

  return <NewProcedureWizard patients={data.patients} templates={data.templates} />;
}
