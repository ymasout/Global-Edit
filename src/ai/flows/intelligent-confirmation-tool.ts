'use server';

/**
 * @fileOverview This file defines a Genkit flow for intelligent confirmation of batch modifications.
 *
 * The flow uses AI to identify potentially unintended changes during batch modification and prompts the user for confirmation.
 *
 * @interface IntelligentConfirmationInput - Defines the input schema for the intelligent confirmation flow.
 * @interface IntelligentConfirmationOutput - Defines the output schema for the intelligent confirmation flow.
 * @function intelligentConfirmationTool - An async function that calls the intelligentConfirmationFlow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConfirmationItemSchema = z.object({
  id: z.string().describe('A unique identifier for this specific match.'),
  originalText: z.string().describe('The actual text that was matched.'),
  searchText: z.string().describe('The text that was searched for.'),
  replacementText: z.string().describe('The text to replace the search text with.'),
  documentContext: z.string().describe('A snippet of text surrounding the match to provide context.'),
});

export type ConfirmationItem = z.infer<typeof ConfirmationItemSchema>;

const IntelligentConfirmationInputSchema = z.object({
    items: z.array(ConfirmationItemSchema)
});

export type IntelligentConfirmationInput = z.infer<typeof IntelligentConfirmationInputSchema>;

const ConfirmationResultSchema = z.object({
  id: z.string().describe('The unique identifier for the match this result corresponds to.'),
  needsConfirmation: z.boolean().describe('Whether the replacement needs confirmation from the user.'),
  reason: z.string().optional().describe('The reason why confirmation is needed.'),
});

const IntelligentConfirmationOutputSchema = z.object({
    results: z.array(ConfirmationResultSchema)
});

export type IntelligentConfirmationOutput = z.infer<typeof IntelligentConfirmationOutputSchema>;

export async function intelligentConfirmationTool(input: IntelligentConfirmationInput): Promise<IntelligentConfirmationOutput> {
  if (!input.items || input.items.length === 0) {
    return { results: [] };
  }
  return intelligentConfirmationFlow(input);
}

const intelligentConfirmationPrompt = ai.definePrompt({
  name: 'intelligentConfirmationPrompt',
  input: {schema: IntelligentConfirmationInputSchema},
  output: {schema: IntelligentConfirmationOutputSchema},
  prompt: `You are an AI assistant helping to determine if text replacements are likely to be unintended. Your default assumption is that a replacement is safe unless there's a clear reason to believe otherwise.

Set 'needsConfirmation' to 'true' ONLY if a replacement is likely unintended. A replacement is likely unintended if:
1.  The search term is part of a larger word, and replacing it would break that word (e.g., replacing 'team' in 'steam' or 'teamwork').
2.  The replacement changes the semantic meaning of the sentence in a way that seems incorrect or nonsensical.
3.  The context suggests the word has a specific meaning that the replacement doesn't fit (e.g., 'Red team' in cybersecurity vs. a sports team).

For all other cases, set 'needsConfirmation' to 'false'. Provide a concise 'reason' if 'needsConfirmation' is true.

For each item in the input array, you must provide a corresponding result object in the output array. Maintain the same 'id'.

Here is the list of items to process:
{{#each items}}
- Item ID: {{this.id}}
- Context: "...{{this.documentContext}}..."
- Search Term: "{{this.searchText}}"
- Original Matched Text: "{{this.originalText}}"
- Replace With: "{{this.replacementText}}"
---
{{/each}}

Respond with a single JSON object with a 'results' key, where the value is an array of result objects.
`,
});

const intelligentConfirmationFlow = ai.defineFlow(
  {
    name: 'intelligentConfirmationFlow',
    inputSchema: IntelligentConfirmationInputSchema,
    outputSchema: IntelligentConfirmationOutputSchema,
  },
  async input => {
    const {output} = await intelligentConfirmationPrompt(input);
    return output!;
  }
);
