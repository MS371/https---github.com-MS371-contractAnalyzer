'use server';

/**
 * @fileOverview Explains contract clauses in plain language.
 *
 * - explainContractClauses - A function that handles the contract clause explanation process.
 * - ExplainContractClausesInput - The input type for the explainContractClauses function.
 * - ExplainContractClausesOutput - The return type for the explainContractClauses function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainContractClausesInputSchema = z.object({
  contractText: z
    .string()
    .describe('The complete text of the contract to be analyzed.'),
});
export type ExplainContractClausesInput = z.infer<
  typeof ExplainContractClausesInputSchema
>;

const ExplainContractClausesOutputSchema = z.object({
  clauseExplanations: z
    .array(z.string())
    .describe(
      'An array of plain language explanations for each clause in the contract.'
    ),
});
export type ExplainContractClausesOutput = z.infer<
  typeof ExplainContractClausesOutputSchema
>;

export async function explainContractClauses(
  input: ExplainContractClausesInput
): Promise<ExplainContractClausesOutput> {
  return explainContractClausesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainContractClausesPrompt',
  input: {schema: ExplainContractClausesInputSchema},
  output: {schema: ExplainContractClausesOutputSchema},
  prompt: `You are an expert legal assistant skilled at explaining contract clauses in plain, easy-to-understand language.

  Analyze the following contract text and provide a plain language explanation for each clause. Focus on translating complex legal terms into simple business language, identifying the key obligations, rights, and potential risks associated with each clause.

  Contract Text:
  {{contractText}}

  Format the output as a numbered list, with each item being the explanation for a contract clause.
  `,
});

const explainContractClausesFlow = ai.defineFlow(
  {
    name: 'explainContractClausesFlow',
    inputSchema: ExplainContractClausesInputSchema,
    outputSchema: ExplainContractClausesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
