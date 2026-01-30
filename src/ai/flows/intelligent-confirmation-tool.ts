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

const IntelligentConfirmationInputSchema = z.object({
  originalText: z.string().describe('The original text in the document.'),
  searchText: z.string().describe('The text to be searched for.'),
  replacementText: z.string().describe('The text to replace the search text with.'),
  documentContext: z.string().describe('Context from the document to help determine if the replacement is appropriate.'),
});

export type IntelligentConfirmationInput = z.infer<typeof IntelligentConfirmationInputSchema>;

const IntelligentConfirmationOutputSchema = z.object({
  needsConfirmation: z.boolean().describe('Whether the replacement needs confirmation from the user.'),
  reason: z.string().optional().describe('The reason why confirmation is needed.'),
});

export type IntelligentConfirmationOutput = z.infer<typeof IntelligentConfirmationOutputSchema>;

export async function intelligentConfirmationTool(input: IntelligentConfirmationInput): Promise<IntelligentConfirmationOutput> {
  return intelligentConfirmationFlow(input);
}

const intelligentConfirmationPrompt = ai.definePrompt({
  name: 'intelligentConfirmationPrompt',
  input: {schema: IntelligentConfirmationInputSchema},
  output: {schema: IntelligentConfirmationOutputSchema},
  prompt: `You are an AI assistant that helps determine if a text replacement in a document is likely to be unintended and require user confirmation.

  Original Text: "{{originalText}}"
  Search Text: "{{searchText}}"
  Replacement Text: "{{replacementText}}"
  Document Context: "{{documentContext}}"

  Consider the original text, the text to be replaced, the replacement text, and the surrounding document context.
  Determine if the replacement is likely to be unintended due to semantic meaning, context, or any other reason.

  Respond with a JSON object indicating whether confirmation is needed and, if so, the reason. The reason must be in Chinese.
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
