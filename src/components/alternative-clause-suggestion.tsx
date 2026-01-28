'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { getAlternativeClause } from '@/lib/actions';
import { Loader2, Lightbulb, Wand2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type SuggestionState = {
    data: { alternativeClause: string; explanation: string; } | null;
    error: string | null;
    pending: boolean;
}

export function AlternativeClauseSuggestion({ contractText, clauseText, identifiedRisks }: { contractText: string, clauseText: string, identifiedRisks: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [state, setState] = useState<SuggestionState>({ data: null, error: null, pending: false });

    async function handleSuggest() {
        if (state.data) return; // Don't re-fetch if data is already there
        setState({ data: null, error: null, pending: true });
        const result = await getAlternativeClause({ contractText, clauseText, identifiedRisks });
        setState({ ...result, pending: false });
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleSuggest}>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    Suggest Alternative
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><Wand2/> AI-Powered Suggestion</DialogTitle>
                    <DialogDescription>
                        Here is an alternative clause to mitigate the identified risks. This is a suggestion and should be reviewed by a legal professional.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-6 max-h-[60vh] overflow-y-auto pr-4">
                    {state.pending && (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <span className="ml-4 text-muted-foreground">Generating suggestion...</span>
                        </div>
                    )}
                    {state.error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{state.error}</AlertDescription>
                        </Alert>
                    )}
                    {state.data && (
                        <div className="space-y-4">
                            <div>
                               <h4 className="font-semibold text-lg">Suggested Clause</h4>
                               <blockquote className="mt-2 border-l-2 pl-6 italic bg-muted/50 p-4 rounded-r-md font-mono">
                                 {state.data.alternativeClause}
                               </blockquote>
                            </div>
                            <div>
                               <h4 className="font-semibold text-lg">Explanation</h4>
                               <p className="text-muted-foreground">{state.data.explanation}</p>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
