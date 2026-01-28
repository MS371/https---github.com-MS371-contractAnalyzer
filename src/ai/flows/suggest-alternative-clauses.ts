'use server';
/**
 * @fileOverview An AI agent that suggests alternative contract clauses to mitigate identified risks.
 *
 * - suggestAlternativeClauses - A function that suggests alternative contract clauses.
 * - SuggestAlternativeClausesInput - The input type for the suggestAlternativeClauses function.
 * - SuggestAlternativeClausesOutput - The return type for the suggestAlternativeClauses function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAlternativeClausesInputSchema = z.object({
  contractText: z.string().describe('The full text of the contract to analyze.'),
  clauseText: z.string().describe('The specific clause text to suggest alternatives for.'),
  identifiedRisks: z.string().describe('A description of the risks identified in the clause.'),
});
export type SuggestAlternativeClausesInput = z.infer<typeof SuggestAlternativeClausesInputSchema>;

const SuggestAlternativeClausesOutputSchema = z.object({
  alternativeClause: z
    .string()
    .describe('An alternative clause formulation to mitigate the identified risks.'),
  explanation: z
    .string()
    .describe('A plain-language explanation of how the alternative clause mitigates the risks.'),
});
export type SuggestAlternativeClausesOutput = z.infer<typeof SuggestAlternativeClausesOutputSchema>;

export async function suggestAlternativeClauses(
  input: SuggestAlternativeClausesInput
): Promise<SuggestAlternativeClausesOutput> {
  return suggestAlternativeClausesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAlternativeClausesPrompt',
  input: {schema: SuggestAlternativeClausesInputSchema},
  output: {schema: SuggestAlternativeClausesOutputSchema},
  prompt: `You are an AI legal assistant specializing in contract review and risk mitigation for small and medium businesses. Given a contract clause and the risks identified within it, suggest an alternative clause formulation that mitigates those risks and provide a clear explanation of how the alternative clause achieves this.

Contract Text:
{{{contractText}}}

Clause Text:
{{{clauseText}}}

Identified Risks:
{{{identifiedRisks}}}

Alternative Clause Suggestion:
`, // The LLM will complete the Alternative Clause Suggestion field. The output schema will guide the format.
});

const suggestAlternativeClausesFlow = ai.defineFlow(
  {
    name: 'suggestAlternativeClausesFlow',
    inputSchema: SuggestAlternativeClausesInputSchema,
    outputSchema: SuggestAlternativeClausesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
