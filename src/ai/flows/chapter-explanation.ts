// src/ai/flows/chapter-explanation.ts
'use server';

/**
 * @fileOverview A chapter explanation AI agent.
 *
 * - explainChapter - A function that handles the chapter explanation process.
 * - ExplainChapterInput - The input type for the explainChapter function.
 * - ExplainChapterOutput - The return type for the explainChapter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainChapterInputSchema = z.object({
  topic: z.string().describe('The topic or chapter name to be explained.'),
  board: z.string().describe('The board of the student (e.g., CBSE, ICSE).'),
  subject: z.string().describe('The subject of the topic (e.g., Math, Science).'),
  grade: z.string().describe('The grade of the student (e.g., 1, 2, ..., 12).'),
});
export type ExplainChapterInput = z.infer<typeof ExplainChapterInputSchema>;

const ExplainChapterOutputSchema = z.object({
  explanation: z.string().describe('The detailed and easy-to-understand explanation of the chapter/topic.'),
});
export type ExplainChapterOutput = z.infer<typeof ExplainChapterOutputSchema>;

export async function explainChapter(input: ExplainChapterInput): Promise<ExplainChapterOutput> {
  return explainChapterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainChapterPrompt',
  input: {schema: ExplainChapterInputSchema},
  output: {schema: ExplainChapterOutputSchema},
  prompt: `You are an expert AI teacher. Your goal is to provide a comprehensive, clear, and engaging explanation of a specific topic for a student. Break down complex concepts into simple, digestible parts. Use examples, analogies, and a structured format (headings, bullet points) to make the content easy to follow.

Grade: {{{grade}}}
Board: {{{board}}}
Subject: {{{subject}}}

Topic to Explain: {{{topic}}}

Generate a detailed explanation based on the above details.`,
});

const explainChapterFlow = ai.defineFlow(
  {
    name: 'explainChapterFlow',
    inputSchema: ExplainChapterInputSchema,
    outputSchema: ExplainChapterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
