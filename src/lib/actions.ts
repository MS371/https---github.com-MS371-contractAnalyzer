'use server';

import { assessContractRisk } from '@/ai/flows/assess-contract-risk';
import { suggestAlternativeClauses } from '@/ai/flows/suggest-alternative-clauses';
import type { SuggestAlternativeClausesInput } from '@/ai/flows/suggest-alternative-clauses';
import { z } from 'zod';

export async function analyzeContract(prevState: any, formData: FormData) {
  const schema = z.object({
    contractText: z.string().min(50, { message: 'Contract text must be at least 50 characters.' }),
  });

  const validatedFields = schema.safeParse({
    contractText: formData.get('contractText'),
  });

  if (!validatedFields.success) {
    return { data: null, error: validatedFields.error.flatten().fieldErrors.contractText?.[0] };
  }

  try {
    const result = await assessContractRisk({ contractText: validatedFields.data.contractText });
    return { data: result, error: null };
  } catch (e: any) {
    console.error("Analysis failed:", e);
    return { data: null, error: e.message || 'An unexpected error occurred during analysis.' };
  }
}

export async function getAlternativeClause(input: SuggestAlternativeClausesInput) {
    try {
        const result = await suggestAlternativeClauses(input);
        return { data: result, error: null };
    } catch (e: any)
    {
        console.error("Suggestion failed:", e);
        return { data: null, error: e.message || 'Failed to generate suggestion.' };
    }
}
