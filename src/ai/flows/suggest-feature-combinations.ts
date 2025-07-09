'use server';

/**
 * @fileOverview A journal entry analysis AI agent.
 *
 * - analyzeEntry - A function that handles the analysis of a journal entry.
 * - AnalyzeEntryInput - The input type for the analyzeEntry function.
 * - AnalyzeEntryOutput - The return type for the analyzeEntry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeEntryInputSchema = z.object({
  entryText: z.string().describe('The full text content of the journal entry.'),
});
export type AnalyzeEntryInput = z.infer<typeof AnalyzeEntryInputSchema>;

const AnalyzeEntryOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise one-paragraph summary of the journal entry.'),
  sentiment: z
    .enum(['positive', 'negative', 'neutral'])
    .describe('The overall sentiment of the entry.'),
  keyThemes: z
    .array(z.string())
    .describe('A list of 3-5 key themes or topics mentioned in the entry.'),
  actionableSuggestion: z.string().describe('A gentle, actionable suggestion based on the entry\'s content to help the user.'),
});
export type AnalyzeEntryOutput = z.infer<typeof AnalyzeEntryOutputSchema>;

export async function analyzeEntry(
  input: AnalyzeEntryInput
): Promise<AnalyzeEntryOutput> {
  return analyzeEntryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeEntryPrompt',
  input: {schema: AnalyzeEntryInputSchema},
  output: {schema: AnalyzeEntryOutputSchema},
  prompt: `You are a compassionate and insightful journaling assistant. Your goal is to help the user reflect on their thoughts and feelings.

Analyze the following journal entry. Based on the text, provide:
1.  A brief, gentle summary of the entry.
2.  The overall sentiment (positive, negative, or neutral).
3.  A list of the key themes or topics.
4.  One kind, actionable suggestion that might help the user based on what they wrote. For example, if they seem stressed, you could suggest a short walk or a breathing exercise.

Journal Entry:
{{{entryText}}}
`,
});

const analyzeEntryFlow = ai.defineFlow(
  {
    name: 'analyzeEntryFlow',
    inputSchema: AnalyzeEntryInputSchema,
    outputSchema: AnalyzeEntryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
