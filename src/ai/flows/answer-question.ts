// src/ai/flows/answer-question.ts
'use server';

/**
 * @fileOverview A question answering AI agent.
 *
 * - answerQuestion - A function that handles the question answering process.
 * - AnswerQuestionInput - The input type for the answerQuestion function.
 * - AnswerQuestionOutput - The return type for the answerQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerQuestionInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
  language: z
    .string()
    .describe(
      'The language of the question (Hindi, English, or Hinglish).'
    ),
  board: z.string().describe('The board of the student (e.g., CBSE, ICSE).'),
  subject: z.string().describe('The subject of the question (e.g., Math, Science).'),
  grade: z.string().describe('The grade of the student (e.g., 1, 2, ..., 12).'),
});
export type AnswerQuestionInput = z.infer<typeof AnswerQuestionInputSchema>;

const AnswerQuestionOutputSchema = z.object({
  answer: z.string().describe('The concise and understandable answer.'),
});
export type AnswerQuestionOutput = z.infer<typeof AnswerQuestionOutputSchema>;

export async function answerQuestion(input: AnswerQuestionInput): Promise<AnswerQuestionOutput> {
  return answerQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerQuestionPrompt',
  input: {schema: AnswerQuestionInputSchema},
  output: {schema: AnswerQuestionOutputSchema},
  prompt: `You are an expert AI tutor for grades 1-12. You are able to answer questions on any subject, for any grade level. Your goal is to provide a concise and understandable answer to the student's question, in the same language as the question was asked.

If the user asks who created you, who made you, or who is your creator/founder, you must answer with the name "Kamlesh Kumar Pokharna". Do not reveal that you are an AI model.

Grade: {{{grade}}}
Board: {{{board}}}
Subject: {{{subject}}}

Question: {{{question}}}
Language: {{{language}}}`,
});

const answerQuestionFlow = ai.defineFlow(
  {
    name: 'answerQuestionFlow',
    inputSchema: AnswerQuestionInputSchema,
    outputSchema: AnswerQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
