'use server';
/**
 * @fileOverview Converts handwritten notes to typed text using Genkit.
 *
 * - convertHandwrittenNotes - A function that converts handwritten notes to typed text.
 * - ConvertHandwrittenNotesInput - The input type for the convertHandwrittenNotes function.
 * - ConvertHandwrittenNotesOutput - The return type for the convertHandwrittenNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConvertHandwrittenNotesInputSchema = z.object({
  handwrittenNoteDataUri: z
    .string()
    .describe(
      "A data URI of the handwritten note image, must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ConvertHandwrittenNotesInput = z.infer<typeof ConvertHandwrittenNotesInputSchema>;

const ConvertHandwrittenNotesOutputSchema = z.object({
  typedText: z.string().describe('The converted typed text.'),
});
export type ConvertHandwrittenNotesOutput = z.infer<typeof ConvertHandwrittenNotesOutputSchema>;

export async function convertHandwrittenNotes(
  input: ConvertHandwrittenNotesInput
): Promise<ConvertHandwrittenNotesOutput> {
  return convertHandwrittenNotesFlow(input);
}

const convertHandwrittenNotesPrompt = ai.definePrompt({
  name: 'convertHandwrittenNotesPrompt',
  input: {schema: ConvertHandwrittenNotesInputSchema},
  output: {schema: ConvertHandwrittenNotesOutputSchema},
  prompt: `You are an AI expert in transcribing handwritten notes to typed text.

  Convert the handwritten note in the image to typed text. Return only the typed text, nothing else.

  Handwritten Note: {{media url=handwrittenNoteDataUri}}`,
});

const convertHandwrittenNotesFlow = ai.defineFlow(
  {
    name: 'convertHandwrittenNotesFlow',
    inputSchema: ConvertHandwrittenNotesInputSchema,
    outputSchema: ConvertHandwrittenNotesOutputSchema,
  },
  async input => {
    const {output} = await convertHandwrittenNotesPrompt(input);
    return output!;
  }
);
