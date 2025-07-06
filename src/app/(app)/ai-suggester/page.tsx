"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { suggestFeatureCombinations, SuggestFeatureCombinationsOutput } from "@/ai/flows/suggest-feature-combinations";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Wand2, Loader2, Sparkles } from "lucide-react";

const formSchema = z.object({
  featureList: z.string().min(3, "Please provide a list of features."),
  testingGoals: z.string().min(10, "Please describe your testing goals."),
});

export default function AISuggesterPage() {
  const [suggestions, setSuggestions] = useState<SuggestFeatureCombinationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      featureList: "New checkout flow, AI recommendations, Social login, Dark mode",
      testingGoals: "Increase user conversion rate and improve user engagement on the platform.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSuggestions(null);
    try {
      const result = await suggestFeatureCombinations(values);
      setSuggestions(result);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to get suggestions. Please try again.",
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
          <h1 className="text-3xl font-bold font-headline">AI Test Suggester</h1>
          <p className="text-muted-foreground">Get AI-powered suggestions for A/B test combinations.</p>
        </div>
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Describe Your Test</CardTitle>
                <CardDescription>Provide details about your features and goals for the AI.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="featureList"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Available Features</FormLabel>
                      <FormControl>
                        <Input placeholder="Comma-separated list of features..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="testingGoals"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Testing Goals</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., Increase user engagement by 10%" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Get Suggestions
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
                <Sparkles className="text-primary"/>
                AI Suggestions
            </CardTitle>
            <CardDescription>Here are some test combinations suggested by our AI.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64">
                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                <p>Thinking of great ideas...</p>
              </div>
            )}
            {!isLoading && !suggestions && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64">
                <p>Your suggestions will appear here.</p>
              </div>
            )}
            {suggestions && (
              <div className="space-y-6 animate-in fade-in-50">
                <div>
                  <h3 className="font-semibold mb-2 text-foreground">Suggested Combinations</h3>
                  <ul className="list-decimal list-inside space-y-2 text-sm text-foreground">
                    {suggestions.suggestedCombinations.map((combo, index) => (
                      <li key={index}>{combo.replace(/^\d+\.\s*/, '')}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-foreground">Reasoning</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{suggestions.reasoning}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
