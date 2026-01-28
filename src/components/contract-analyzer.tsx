'use client';

import { useState, useRef, useActionState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useFormStatus } from 'react-dom';
import { analyzeContract } from '@/lib/actions';
import { Loader2, Sparkles, AlertTriangle, ShieldCheck, ShieldAlert, ShieldX, Printer, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { AssessContractRiskOutput } from '@/ai/flows/assess-contract-risk';
import { AlternativeClauseSuggestion } from './alternative-clause-suggestion';

if (typeof window !== 'undefined') {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.mjs`;
}

const initialState: {
  data: AssessContractRiskOutput | null;
  error: string | null;
} = {
  data: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Analyze Contract
        </>
      )}
    </Button>
  );
}

const RiskBadge = ({ score }: { score: 'Low' | 'Medium' | 'High' }) => {
    const riskMap = {
        High: { variant: 'destructive', Icon: ShieldX, label: 'High Risk' },
        Medium: { variant: 'default', Icon: ShieldAlert, label: 'Medium Risk' },
        Low: { variant: 'outline', Icon: ShieldCheck, label: 'Low Risk' }
    } as const;

    const { variant, Icon, label } = riskMap[score];
    return (
        <Badge variant={variant} className="shrink-0">
            <Icon className="mr-1 h-3 w-3" />
            {label}
        </Badge>
    );
};


export function ContractAnalyzer() {
  const [state, formAction] = useActionState(analyzeContract, initialState);
  const [contractText, setContractText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        let text = '';
        try {
          if (file.type === 'application/pdf') {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjs.getDocument(arrayBuffer).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              const pageText = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
              fullText += pageText + '\n\n';
            }
            text = fullText;
          } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            text = result.value;
          } else { // txt, md, etc.
            text = await file.text();
          }
          setContractText(text);
        } catch (error) {
          console.error('Error parsing file:', error);
          // You could use a toast notification here to inform the user
        }
    }
    if (event.target) {
      event.target.value = '';
    }
  };

  return (
    <div className="grid gap-6">
      <Card className="no-print">
        <CardHeader>
          <CardTitle>Contract Analysis</CardTitle>
          <CardDescription>Paste your contract text below, or upload a document to get an AI-powered risk assessment and explanation.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="grid gap-4">
            <Textarea
              name="contractText"
              placeholder="Paste your contract text here..."
              className="min-h-[250px] text-sm font-mono"
              value={contractText}
              onChange={(e) => setContractText(e.target.value)}
              required
            />
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Document
                    </Button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".txt,.md,.pdf,.docx"
                    />
                    <p className="text-xs text-muted-foreground mt-2">Supported formats: .txt, .md, .pdf, .docx</p>
                </div>
              <SubmitButton />
            </div>
          </form>
        </CardContent>
      </Card>

      {state.error && (
        <Card className="border-destructive">
            <CardHeader className="flex flex-row items-center gap-2">
                <AlertTriangle className="text-destructive h-5 w-5"/>
                <CardTitle className="text-destructive">Analysis Failed</CardTitle>
            </CardHeader>
            <CardContent>
                <p>There was an error analyzing your contract. Please try again.</p>
                <p className="text-muted-foreground text-sm mt-2">{state.error}</p>
            </CardContent>
        </Card>
      )}

      {state.data && (
        <div className="space-y-6">
            <div className="flex justify-between items-center no-print">
                <h2 className="text-2xl font-bold">Analysis Report</h2>
                <Button variant="outline" onClick={() => window.print()}>
                <Printer className="mr-2 h-4 w-4" />
                Export as PDF
                </Button>
            </div>

            <div className="print-container grid gap-6">
                <Card>
                    <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        Overall Risk Assessment
                        <RiskBadge score={state.data.contractRiskScore} />
                    </CardTitle>
                    </CardHeader>
                    <CardContent>
                    <p className="text-muted-foreground">{state.data.summary}</p>
                    </CardContent>
                </Card>

                {state.data.extractedData && (
                  <Card>
                      <CardHeader>
                          <CardTitle>Extracted Key Information</CardTitle>
                      </CardHeader>
                      <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 text-sm">
                          {state.data.extractedData.parties?.length > 0 && (
                              <div>
                                  <h4 className="font-semibold">Parties</h4>
                                  <ul className="list-disc list-inside text-muted-foreground">
                                      {state.data.extractedData.parties.map((p, i) => <li key={i}>{p}</li>)}
                                  </ul>
                              </div>
                          )}
                          {state.data.extractedData.effectiveDate && (
                              <div>
                                  <h4 className="font-semibold">Effective Date</h4>
                                  <p className="text-muted-foreground">{state.data.extractedData.effectiveDate}</p>
                              </div>
                          )}
                          {state.data.extractedData.jurisdiction && (
                              <div>
                                  <h4 className="font-semibold">Jurisdiction / Governing Law</h4>
                                  <p className="text-muted-foreground">{state.data.extractedData.jurisdiction}</p>
                              </div>
                          )}
                           {state.data.extractedData.financialAmounts && state.data.extractedData.financialAmounts.length > 0 && (
                              <div>
                                  <h4 className="font-semibold">Financial Amounts</h4>
                                  <ul className="list-disc list-inside text-muted-foreground">
                                      {state.data.extractedData.financialAmounts.map((p, i) => <li key={i}>{p}</li>)}
                                  </ul>
                              </div>
                          )}
                           {state.data.extractedData.liabilities && state.data.extractedData.liabilities.length > 0 && (
                              <div className="sm:col-span-1 lg:col-span-1">
                                  <h4 className="font-semibold">Liabilities</h4>
                                  <ul className="list-disc list-inside text-muted-foreground">
                                      {state.data.extractedData.liabilities.map((p, i) => <li key={i}>{p}</li>)}
                                  </ul>
                              </div>
                          )}
                          {state.data.extractedData.terminationConditions && (
                              <div className="sm:col-span-2 lg:col-span-3">
                                  <h4 className="font-semibold">Termination Conditions</h4>
                                  <p className="text-muted-foreground whitespace-pre-wrap">{state.data.extractedData.terminationConditions}</p>
                              </div>
                          )}
                      </CardContent>
                  </Card>
                )}


                <Card>
                    <CardHeader>
                    <CardTitle>Clause-by-Clause Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {state.data.clauseRisks.map((clause, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger className="text-left hover:no-underline">
                                <div className="flex items-center gap-4 w-full">
                                    <RiskBadge score={clause.riskScore} />
                                    <p className="truncate flex-1 font-mono text-sm">{clause.clauseText}</p>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4 pt-4">
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                  <h4 className="font-semibold mb-1">Original Clause</h4>
                                  <p className="font-mono text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">{clause.clauseText}</p>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-1">Explanation</h4>
                                <p>{clause.explanation}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="font-semibold">Clause Type:</h4>
                                    <Badge variant="secondary">{clause.clauseType}</Badge>
                                </div>
                                {clause.tags?.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="font-semibold">Tags:</h4>
                                        {clause.tags.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
                                    </div>
                                )}
                            </div>

                            {(clause.riskScore === 'Medium' || clause.riskScore === 'High') && (
                                <div className="no-print border-t pt-4">
                                    <AlternativeClauseSuggestion 
                                        contractText={contractText}
                                        clauseText={clause.clauseText}
                                        identifiedRisks={clause.explanation}
                                    />
                                </div>
                            )}
                            </AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                    </CardContent>
                </Card>
            </div>
        </div>
      )}
    </div>
  );
}
