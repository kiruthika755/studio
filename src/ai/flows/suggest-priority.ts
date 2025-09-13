'use server';

/**
 * @fileOverview AI-powered priority suggestion for to-do items.
 *
 * This file defines a Genkit flow that uses a language model to suggest
 * a priority for to-do items. It exports:
 * - `suggestPriority`:  The function to call to get a priority suggestion.
 * - `SuggestPriorityInput`: The type definition for the input to suggestPriority.
 * - `SuggestPriorityOutput`: The type definition for the output of suggestPriority.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPriorityInputSchema = z.object({
  task: z.string().describe('The to-do task for which to suggest a priority.'),
});
export type SuggestPriorityInput = z.infer<typeof SuggestPriorityInputSchema>;

const SuggestPriorityOutputSchema = z.object({
  priority: z
    .enum(['High', 'Medium', 'Low'])
    .describe('The suggested priority for the task.'),
});
export type SuggestPriorityOutput = z.infer<typeof SuggestPriorityOutputSchema>;

export async function suggestPriority(input: SuggestPriorityInput): Promise<SuggestPriorityOutput> {
  return suggestPriorityFlow(input);
}

const suggestPriorityPrompt = ai.definePrompt({
  name: 'suggestPriorityPrompt',
  input: {schema: SuggestPriorityInputSchema},
  output: {schema: SuggestPriorityOutputSchema},
  prompt: `Based on the content of the to-do task, suggest a priority level.
You must respond with only one of the following: "High", "Medium", or "Low".

Task: {{{task}}}
Priority:`,
});

const suggestPriorityFlow = ai.defineFlow(
  {
    name: 'suggestPriorityFlow',
    inputSchema: SuggestPriorityInputSchema,
    outputSchema: SuggestPriorityOutputSchema,
  },
  async input => {
    const {output} = await suggestPriorityPrompt(input);
    return output!;
  }
);
