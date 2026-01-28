'use client';

import { useState, useRef, useActionState } from 'react';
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
        const text = await file.text();
        setContractText(text);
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
                        accept=".txt,.md"
                    />
                    <p className="text-xs text-muted-foreground mt-2">Supported formats: .txt, .md</p>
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
                            <div>
                                <h4 className="font-semibold mb-1">Original Clause</h4>
                                <p className="font-mono text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">{clause.clauseText}</p>
                            </div>
                            <div>
                                <h4 className="font-semibold mb-1">Explanation</h4>
                                <p>{clause.explanation}</p>
                            </div>
                            {(clause.riskScore === 'Medium' || clause.riskScore === 'High') && (
                                <div className="no-print">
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
