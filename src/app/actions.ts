"use server";

import { z } from "zod";
import { answerQuestion } from "@/ai/flows/answer-question";
import type { AnswerQuestionOutput } from "@/ai/flows/answer-question";
import { generateImage } from "@/ai/flows/generate-image";
import type { GenerateImageOutput } from "@/ai/flows/generate-image";
import { explainChapter } from "@/ai/flows/chapter-explanation";
import type { ExplainChapterOutput } from "@/ai/flows/chapter-explanation";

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

const imageSchema = z.object({
    prompt: z.string().min(1),
});

export async function handleImageGenerationSubmit(
    data: unknown
): Promise<ActionResult<GenerateImageOutput>> {
    const parsed = imageSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: "Invalid input." };
    }

    try {
        const result = await generateImage(parsed.data);
        return { success: true, data: result };
    } catch (e) {
        console.error(e);
        return {
            success: false,
            error: e instanceof Error ? e.message : "An unknown error occurred.",
        };
    }
}

const explanationSchema = z.object({
  topic: z.string().min(1),
  board: z.string().min(1),
  subject: z.string().min(1),
  grade: z.string().min(1),
});

export async function handleExplanationSubmit(
  data: unknown
): Promise<ActionResult<ExplainChapterOutput>> {
  const parsed = explanationSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const result = await explainChapter(parsed.data);
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    return {
      success: false,
      error: e instanceof Error ? e.message : "An unknown error occurred.",
    };
  }
}
