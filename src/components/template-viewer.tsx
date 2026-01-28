'use client';

import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Eye, Copy } from 'lucide-react';

interface Template {
  id: string;
  title: string;
  description: string;
  content: string;
}

export function TemplateViewer({ template }: { template: Template }) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(template.content);
    toast({
      title: 'Copied to clipboard!',
      description: `The ${template.title} template has been copied.`,
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
            <Eye className="mr-2 h-4 w-4" />
            View Template
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{template.title}</DialogTitle>
          <DialogDescription>{template.description}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] rounded-md border p-4">
          <pre className="text-sm whitespace-pre-wrap font-sans">{template.content}</pre>
        </ScrollArea>
        <DialogFooter className="no-print">
            <Button onClick={handleCopy}>
                <Copy className="mr-2 h-4 w-4" />
                Copy Text
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
