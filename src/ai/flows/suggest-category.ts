'use server';

/**
 * @fileOverview AI-powered category suggestion for to-do items.
 *
 * This file defines a Genkit flow that uses a language model to suggest
 * categories for to-do items. It exports:
 * - `suggestCategory`:  The function to call to get category suggestions.
 * - `SuggestCategoryInput`: The type definition for the input to suggestCategory.
 * - `SuggestCategoryOutput`: The type definition for the output of suggestCategory.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCategoryInputSchema = z.object({
  task: z.string().describe('The to-do task for which to suggest categories.'),
});
export type SuggestCategoryInput = z.infer<typeof SuggestCategoryInputSchema>;

const SuggestCategoryOutputSchema = z.object({
  categories: z
    .array(z.string())
    .describe('An array of suggested categories for the task.'),
});
export type SuggestCategoryOutput = z.infer<typeof SuggestCategoryOutputSchema>;

export async function suggestCategory(input: SuggestCategoryInput): Promise<SuggestCategoryOutput> {
  return suggestCategoryFlow(input);
}

const suggestCategoryPrompt = ai.definePrompt({
  name: 'suggestCategoryPrompt',
  input: {schema: SuggestCategoryInputSchema},
  output: {schema: SuggestCategoryOutputSchema},
  prompt: `Suggest 3-5 relevant categories for the following to-do task:\n\nTask: {{{task}}}\n\nCategories:`,
});

const suggestCategoryFlow = ai.defineFlow(
  {
    name: 'suggestCategoryFlow',
    inputSchema: SuggestCategoryInputSchema,
    outputSchema: SuggestCategoryOutputSchema,
  },
  async input => {
    const {output} = await suggestCategoryPrompt(input);
    return output!;
  }
);
