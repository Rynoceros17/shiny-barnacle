"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { analyzeEntry, AnalyzeEntryOutput } from "@/ai/flows/suggest-feature-combinations"; // Re-using the file path
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Wand2, Loader2, Sparkles, Lightbulb, MessageSquareQuote, Tags, BrainCircuit } from "lucide-react";
import type { JournalEntry } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

// This would normally be in its own file (e.g., src/lib/storage.ts)
const getEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return [];
  const entries = localStorage.getItem("journalEntries");
  return entries ? JSON.parse(entries) : [];
};

const formSchema = z.object({
  entryId: z.string().min(1, "Please select an entry to analyze."),
});

export default function InsightsPage() {
  const [analysis, setAnalysis] = useState<AnalyzeEntryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setEntries(getEntries());
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    try {
      const entry = entries.find(e => e.id === values.entryId);
      if (!entry) {
        throw new Error("Entry not found");
      }
      const result = await analyzeEntry({ entryText: entry.content });
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to get analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-headline">Journal Insights</h1>
          <p className="text-muted-foreground">Let AI help you reflect on your thoughts.</p>
        </div>
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Analyze an Entry</CardTitle>
                <CardDescription>Select a journal entry and let our AI provide you with some insights.</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="entryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Journal Entry</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose an entry..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {entries.length > 0 ? entries.map((entry) => (
                            <SelectItem key={entry.id} value={entry.id}>
                              {entry.title} - {new Date(entry.date).toLocaleDateString()}
                            </SelectItem>
                          )) : <SelectItem value="none" disabled>No entries found</SelectItem>}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading || entries.length === 0} className="w-full sm:w-auto">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="mr-2 h-4 w-4" />
                      Generate Insights
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>

      <div className="sticky top-24">
        <Card className="min-h-[400px] shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-primary" />
              AI Analysis
            </CardTitle>
            <CardDescription>Here are the insights from your selected entry.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64">
                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                <p>Reading between the lines...</p>
              </div>
            )}
            {!isLoading && !analysis && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64">
                <p>Your analysis will appear here.</p>
              </div>
            )}
            {analysis && (
              <div className="space-y-6 animate-in fade-in-50">
                <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2"><MessageSquareQuote className="h-4 w-4 text-primary" /> Summary</h3>
                    <p className="text-sm text-muted-foreground italic">"{analysis.summary}"</p>
                </div>
                 <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2"><Tags className="h-4 w-4 text-primary" /> Key Themes</h3>
                    <div className="flex flex-wrap gap-2">
                        {analysis.keyThemes.map((theme, index) => (
                            <Badge key={index} variant="secondary">{theme}</Badge>
                        ))}
                    </div>
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2"><Lightbulb className="h-4 w-4 text-primary" /> Actionable Suggestion</h3>
                    <p className="text-sm text-muted-foreground">{analysis.actionableSuggestion}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
