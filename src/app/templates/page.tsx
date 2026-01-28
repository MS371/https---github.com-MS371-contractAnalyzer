import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { contractTemplates } from "@/lib/data";
import { TemplateViewer } from "@/components/template-viewer";

export default function TemplatesPage() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {contractTemplates.map((template) => (
        <Card key={template.id} className="flex flex-col">
          <CardHeader>
            <CardTitle>{template.title}</CardTitle>
            <CardDescription>{template.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow"></CardContent>
          <CardFooter>
            <TemplateViewer template={template} />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
