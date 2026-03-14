import { ProceduresTable } from "@/components/procedures/procedures-table";
import { getDashboardProcedures } from "@/lib/data";

export default async function ProceduresPage() {
  const procedures = await getDashboardProcedures();

  return <ProceduresTable procedures={procedures} />;
}
