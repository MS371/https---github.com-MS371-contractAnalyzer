'use server';

/**
 * @fileOverview This file defines a Genkit flow for assessing contract risk.
 *
 * - assessContractRisk - An asynchronous function that takes contract text as input and returns a risk assessment.
 * - AssessContractRiskInput - The input type for the assessContractRisk function, which is the contract text.
 * - AssessContractRiskOutput - The output type for the assessContractRisk function, which includes clause-level and contract-level risk scores.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessContractRiskInputSchema = z.object({
  contractText: z.string().describe('The full text of the contract to assess.'),
});

export type AssessContractRiskInput = z.infer<typeof AssessContractRiskInputSchema>;

const ClauseRiskSchema = z.object({
  clauseText: z.string().describe('The text of the contract clause.'),
  riskScore: z.enum(['Low', 'Medium', 'High']).describe('The risk score for the clause.'),
  explanation: z.string().describe('Explanation of the risk score.'),
});

const AssessContractRiskOutputSchema = z.object({
  clauseRisks: z.array(ClauseRiskSchema).describe('An array of risk assessments for individual clauses.'),
  contractRiskScore: z.enum(['Low', 'Medium', 'High']).describe('The overall risk score for the contract.'),
  summary: z.string().describe('A summary of the contract risk assessment.'),
});

export type AssessContractRiskOutput = z.infer<typeof AssessContractRiskOutputSchema>;

export async function assessContractRisk(input: AssessContractRiskInput): Promise<AssessContractRiskOutput> {
  return assessContractRiskFlow(input);
}

const assessContractRiskPrompt = ai.definePrompt({
  name: 'assessContractRiskPrompt',
  input: {schema: AssessContractRiskInputSchema},
  output: {schema: AssessContractRiskOutputSchema},
  prompt: `You are an AI legal assistant specializing in contract risk assessment. Analyze the provided contract text and provide a risk assessment, including clause-level and contract-level risk scores.

Contract Text: {{{contractText}}}

Analyze each clause and provide a risk score (Low, Medium, High) and explanation. Also, provide an overall risk score for the entire contract (Low, Medium, High) and a summary of the assessment.

Output the result in JSON format.

Follow this output schema:
${JSON.stringify(AssessContractRiskOutputSchema.shape, null, 2)}`,
});

const assessContractRiskFlow = ai.defineFlow(
  {
    name: 'assessContractRiskFlow',
    inputSchema: AssessContractRiskInputSchema,
    outputSchema: AssessContractRiskOutputSchema,
  },
  async input => {
    const {output} = await assessContractRiskPrompt(input);
    return output!;
  }
);
