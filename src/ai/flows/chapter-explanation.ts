// src/ai/flows/chapter-explanation.ts
'use server';

/**
 * @fileOverview An AI agent that generates chapter explanations in PDF format.
 *
 * - generateChapterExplanation - A function that generates the chapter explanation.
 * - ChapterExplanationInput - The input type for the generateChapterExplanation function.
 * - ChapterExplanationOutput - The return type for the generateChapterExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as fs from 'fs';
import {htmlToPdf} from '@/ai/pdf-utils';

const ChapterExplanationInputSchema = z.object({
  chapterName: z.string().describe('The name of the chapter.'),
  subject: z.string().describe('The subject of the chapter.'),
  gradeLevel: z.number().describe('The grade level of the chapter (1-12).'),
  board: z
    .string()
    .describe(
      'The educational board (e.g., CBSE, ICSE, UP Board). Must be an exact match.'
    ),
});
export type ChapterExplanationInput = z.infer<typeof ChapterExplanationInputSchema>;

const ChapterExplanationOutputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      'The PDF data URI containing the chapter explanation. Expected format: data:application/pdf;base64,<encoded_data>.'
    ),
});
export type ChapterExplanationOutput = z.infer<typeof ChapterExplanationOutputSchema>;

export async function generateChapterExplanation(
  input: ChapterExplanationInput
): Promise<ChapterExplanationOutput> {
  return chapterExplanationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chapterExplanationPrompt',
  input: {schema: ChapterExplanationInputSchema},
  output: {schema: z.string().describe('The chapter explanation in HTML format.')},
  prompt: `You are an expert educator specializing in creating chapter explanations for students from grades 1-12.

You will generate a detailed and comprehensive chapter explanation in HTML format for the following:

Chapter Name: {{{chapterName}}}
Subject: {{{subject}}}
Grade Level: {{{gradeLevel}}}
Board: {{{board}}}

The explanation should cover all key concepts, provide examples, and be suitable for the specified grade level and board. Ensure the HTML is well-structured and includes appropriate headings, paragraphs, lists, and any other necessary elements to enhance readability.

Include simplified mathematical equations using basic HTML elements (e.g., superscripts for exponents). Do not use LaTeX or any external libraries.

Do not include a header or footer in the HTML. Only include the body.

Make sure to escape any user input to prevent XSS.

Ensure that any images are referenced via https URLs, and are freely available for use without licensing restrictions.
`,
});

const chapterExplanationFlow = ai.defineFlow(
  {
    name: 'chapterExplanationFlow',
    inputSchema: ChapterExplanationInputSchema,
    outputSchema: ChapterExplanationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);

    // Generate the PDF from the HTML
    if (!output) {
      throw new Error('No chapter explanation generated.');
    }
    const pdfBuffer = await htmlToPdf(output);

    // Convert the PDF to a data URI
    const pdfBase64 = pdfBuffer.toString('base64');
    const pdfDataUri = `data:application/pdf;base64,${pdfBase64}`;

    return {pdfDataUri};
  }
);
