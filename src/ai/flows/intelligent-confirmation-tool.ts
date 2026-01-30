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
  prompt: `You are an AI assistant that helps determine if text replacements in a document are likely to be unintended and require user confirmation.

  You will be given a list of potential replacements. For each replacement, consider the original text, the search term, the replacement text, and the surrounding document context.
  Determine if the replacement is likely to be unintended due to semantic meaning, context, or any other reason.

  For each item in the input array, you must provide a corresponding result object in the output array. Maintain the same 'id' for each item.

  Here is the list of items to process:
  {{#each items}}
  - Item ID: {{this.id}}
  - Context: "...{{this.documentContext}}..."
  - Search Term: "{{this.searchText}}"
  - Original Matched Text: "{{this.originalText}}"
  - Replace With: "{{this.replacementText}}"
  ---
  {{/each}}

  Respond with a single JSON object with a 'results' key. The value of 'results' should be an array of objects. Each object must contain 'id', 'needsConfirmation', and an optional 'reason'.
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
