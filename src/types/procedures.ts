export type TemplateField =
  | {
      name: string;
      type: "text" | "textarea" | "number" | "date";
      label: string;
      required?: boolean;
    }
  | {
      name: string;
      type: "select";
      label: string;
      required?: boolean;
      options: string[];
    };

export type ProcedureTemplate = {
  id: string;
  name: string;
  specialty: string;
  fields_json: TemplateField[];
};

export type BillingSuggestion = {
  cpt_code: string;
  icd_code: string;
  description: string;
  confidence: number;
};

