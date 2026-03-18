'use server';
/**
 * @fileOverview An AI assistant for suggesting product names and attribute categories.
 *
 * - aiProductNamingAssistant - A function that handles the product naming and categorization process.
 * - AiProductNamingAssistantInput - The input type for the aiProductNamingAssistant function.
 * - AiProductNamingAssistantOutput - The return type for the aiProductNamingAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiProductNamingAssistantInputSchema = z.object({
  description: z
    .string()
    .describe('A brief description of the new inventory item.'),
});
export type AiProductNamingAssistantInput = z.infer<
  typeof AiProductNamingAssistantInputSchema
>;

const AiProductNamingAssistantOutputSchema = z.object({
  suggestedNames: z
    .array(z.string())
    .describe('A list of relevant product names.'),
  suggestedCategories: z
    .array(z.string())
    .describe('A list of relevant attribute categories.'),
});
export type AiProductNamingAssistantOutput = z.infer<
  typeof AiProductNamingAssistantOutputSchema
>;

export async function aiProductNamingAssistant(
  input: AiProductNamingAssistantInput
): Promise<AiProductNamingAssistantOutput> {
  return aiProductNamingAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiProductNamingAssistantPrompt',
  input: {schema: AiProductNamingAssistantInputSchema},
  output: {schema: AiProductNamingAssistantOutputSchema},
  prompt: `You are an AI assistant designed to help shop managers with product naming and categorization for hydraulic shop inventory.
Given a brief description of a new inventory item, suggest relevant, concise product names and appropriate attribute categories.

Description: {{{description}}}`,
});

const aiProductNamingAssistantFlow = ai.defineFlow(
  {
    name: 'aiProductNamingAssistantFlow',
    inputSchema: AiProductNamingAssistantInputSchema,
    outputSchema: AiProductNamingAssistantOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
