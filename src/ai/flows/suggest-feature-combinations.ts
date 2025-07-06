'use server';

/**
 * @fileOverview A feature combination suggestion AI agent.
 *
 * - suggestFeatureCombinations - A function that handles the suggestion of feature combinations for A/B testing.
 * - SuggestFeatureCombinationsInput - The input type for the suggestFeatureCombinations function.
 * - SuggestFeatureCombinationsOutput - The return type for the suggestFeatureCombinations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFeatureCombinationsInputSchema = z.object({
  featureList: z
    .string()
    .describe('A comma-separated list of features available for testing.'),
  testingGoals: z
    .string()
    .describe(
      'A description of the goals of the A/B test, such as increasing user engagement or improving conversion rates.'
    ),
});
export type SuggestFeatureCombinationsInput = z.infer<
  typeof SuggestFeatureCombinationsInputSchema
>;

const SuggestFeatureCombinationsOutputSchema = z.object({
  suggestedCombinations: z
    .array(z.string())
    .describe(
      'An array of suggested feature combinations for A/B testing, based on the provided feature list and testing goals.'
    ),
  reasoning: z
    .string()
    .describe(
      'The AI agents reasoning for suggesting the feature combinations.'
    ),
});
export type SuggestFeatureCombinationsOutput = z.infer<
  typeof SuggestFeatureCombinationsOutputSchema
>;

export async function suggestFeatureCombinations(
  input: SuggestFeatureCombinationsInput
): Promise<SuggestFeatureCombinationsOutput> {
  return suggestFeatureCombinationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFeatureCombinationsPrompt',
  input: {schema: SuggestFeatureCombinationsInputSchema},
  output: {schema: SuggestFeatureCombinationsOutputSchema},
  prompt: `You are an expert product manager specializing in A/B testing.

You will use the provided information to suggest feature combinations for A/B testing that align with the specified testing goals.

Feature List: {{{featureList}}}
Testing Goals: {{{testingGoals}}}

Suggest at least 3 feature combinations, and explain your reasoning for suggesting each combination. Return the combinations as a numbered list in the suggestedCombinations array.
`,
});

const suggestFeatureCombinationsFlow = ai.defineFlow(
  {
    name: 'suggestFeatureCombinationsFlow',
    inputSchema: SuggestFeatureCombinationsInputSchema,
    outputSchema: SuggestFeatureCombinationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
