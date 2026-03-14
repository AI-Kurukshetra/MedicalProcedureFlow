import type { BillingSuggestion } from "@/types/procedures";

import { billingSuggestions } from "@/lib/mock-data";

export async function suggestBillingCodes(): Promise<BillingSuggestion[]> {
  if (!process.env.OPENAI_API_KEY) {
    return billingSuggestions;
  }

  return billingSuggestions;
}

