"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const formSchema = z.object({
  testName: z.string().min(2, "Test name must be at least 2 characters."),
  hypothesis: z.string().min(10, "Hypothesis must be at least 10 characters."),
  feature: z.string({ required_error: "Please select a feature to test." }),
  variantA: z.string().min(2, "Variant A name is required."),
  variantB: z.string().min(2, "Variant B name is required."),
});

const features = [
  { id: 'feat_1', name: 'New Checkout Flow' },
  { id: 'feat_2', name: 'AI Product Recommendations' },
  { id: 'feat_5', name: 'Gamified User Onboarding' },
  { id: 'feat_6', name: 'Dark Mode' },
];

export default function ABTestingPage() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      testName: "",
      hypothesis: "",
      variantA: "Control",
      variantB: "Challenger",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    toast({
      title: "Test Created!",
      description: "Your new A/B test has been configured.",
    });
    console.log(values);
    form.reset();
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold font-headline">A/B Test Configuration</h1>
        <p className="text-muted-foreground">Configure A/B tests with different feature variants.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New A/B Test</CardTitle>
          <CardDescription>Fill out the details below to start a new test.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="testName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Test Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., New Call-to-Action Button Test" {...field} />
                    </FormControl>
                    <FormDescription>
                      A descriptive name for your A/B test.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hypothesis"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hypothesis</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="We believe that changing the CTA button color will increase clicks by 15%..."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      What is the expected outcome of this test?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="feature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Feature to Test</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a feature" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {features.map((feature) => (
                          <SelectItem key={feature.id} value={feature.id}>
                            {feature.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      The feature that this test will affect.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="variantA"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variant A</FormLabel>
                      <FormControl>
                        <Input placeholder="Control" {...field} />
                      </FormControl>
                      <FormDescription>
                        Usually the control group.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="variantB"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variant B</FormLabel>
                      <FormControl>
                        <Input placeholder="Challenger" {...field} />
                      </FormControl>
                      <FormDescription>
                        The new version you are testing.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit">Create Test</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
