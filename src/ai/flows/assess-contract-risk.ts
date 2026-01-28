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

const ExtractedDataSchema = z.object({
  parties: z.array(z.string()).describe('The names of the parties involved in the contract.'),
  effectiveDate: z.string().optional().describe('The effective date of the contract.'),
  terminationConditions: z.string().optional().describe('The conditions under which the contract can be terminated.'),
  jurisdiction: z.string().optional().describe('The governing law or jurisdiction of the contract.'),
  financialAmounts: z.array(z.string()).optional().describe('Any financial amounts mentioned.'),
  liabilities: z.array(z.string()).optional().describe('Specific liabilities or obligations.'),
});

const ClauseRiskSchema = z.object({
  clauseText: z.string().describe('The text of the contract clause.'),
  riskScore: z.enum(['Low', 'Medium', 'High']).describe('The risk score for the clause.'),
  explanation: z.string().describe('Explanation of the risk score and identified issues.'),
  clauseType: z.enum(['Obligation', 'Right', 'Prohibition', 'Definition', 'General']).describe('The type of clause (e.g., Obligation, Right, Prohibition).'),
  tags: z.array(z.string()).describe('Tags identifying specific types of clauses like "Penalty", "Indemnity", "Unilateral Termination", "Arbitration", "Jurisdiction", "Auto-Renewal", "Non-compete", "IP Transfer".'),
});

const AssessContractRiskOutputSchema = z.object({
  extractedData: ExtractedDataSchema.describe('Key data points extracted from the entire contract.'),
  clauseRisks: z.array(ClauseRiskSchema).describe('An array of risk assessments for individual clauses.'),
  contractRiskScore: z.enum(['Low', 'Medium', 'High']).describe('The overall risk score for the contract.'),
  summary: z.string().describe('A simplified summary of the contract, highlighting key aspects and potential risks.'),
});

export type AssessContractRiskOutput = z.infer<typeof AssessContractRiskOutputSchema>;

export async function assessContractRisk(input: AssessContractRiskInput): Promise<AssessContractRiskOutput> {
  return assessContractRiskFlow(input);
}

const assessContractRiskPrompt = ai.definePrompt({
  name: 'assessContractRiskPrompt',
  input: {schema: AssessContractRiskInputSchema},
  output: {schema: AssessContractRiskOutputSchema},
  prompt: `You are an AI legal assistant specializing in contract analysis for small and medium-sized businesses. Your task is to perform a comprehensive analysis of the provided contract text in English or Hindi. If in Hindi, normalize it to English for analysis but keep the clause text in original language.

Contract Text:
{{{contractText}}}

Your analysis should include the following, formatted as JSON:

1.  **Extracted Data:** Identify and extract the following key data points from the entire contract:
    *   Parties involved.
    *   Effective Date.
    *   Termination Conditions.
    *   Governing Law/Jurisdiction.
    *   Financial Amounts mentioned.
    *   Key liabilities and obligations.

2.  **Clause-by-Clause Analysis:** For each significant clause in the contract:
    *   Provide the original \`clauseText\`.
    *   Assign a \`riskScore\` (Low, Medium, or High).
    *   Write a plain-language \`explanation\` of the clause, what it means for the business, and why it received its risk score. Mention any ambiguities.
    *   Categorize the \`clauseType\` as one of: 'Obligation', 'Right', 'Prohibition', 'Definition', 'General'.
    *   Add relevant \`tags\` if the clause is one of the following types: "Penalty", "Indemnity", "Unilateral Termination", "Arbitration", "Jurisdiction", "Auto-Renewal", "Non-compete", "IP Transfer".

3.  **Overall Assessment:**
    *   Provide a composite \`contractRiskScore\` (Low, Medium, or High) for the entire contract.
    *   Write a concise \`summary\` of the contract. This should be a simplified overview, highlighting the main purpose, key terms, and the most significant risks or points of attention for a business owner.

Follow this output schema strictly:
${JSON.stringify({ ...AssessContractRiskOutputSchema.shape }, null, 2)}
`,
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
