"use server";

import { z } from "zod";
import { answerQuestion } from "@/ai/flows/answer-question";
import { generateChapterExplanation } from "@/ai/flows/chapter-explanation";
import type { AnswerQuestionOutput } from "@/ai/flows/answer-question";
import type { ChapterExplanationOutput } from "@/ai/flows/chapter-explanation";

type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

const qnaSchema = z.object({
  question: z.string().min(1),
  language: z.string().min(1),
  board: z.string().min(1),
  subject: z.string().min(1),
  grade: z.string().min(1),
});

const chapterSchema = z.object({
  chapterName: z.string().min(1),
  subject: z.string().min(1),
  gradeLevel: z.coerce.number().min(1).max(12),
  board: z.string().min(1),
});

export async function handleQuestionSubmit(
  data: unknown
): Promise<ActionResult<AnswerQuestionOutput>> {
  const parsed = qnaSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const result = await answerQuestion(parsed.data);
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    return {
      success: false,
      error: e instanceof Error ? e.message : "An unknown error occurred.",
    };
  }
}

export async function handleChapterExplanationSubmit(
  data: unknown
): Promise<ActionResult<ChapterExplanationOutput>> {
  const parsed = chapterSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const result = await generateChapterExplanation(parsed.data);
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    return {
      success: false,
      error: e instanceof Error ? e.message : "An unknown error occurred.",
    };
  }
}
