import { z } from "zod";
import { extractJson } from "@/lib/ai-json";
const text = (max: number) => z.string().transform((s) => s.trim().slice(0, max));
const nonempty = (max: number) => text(max).pipe(z.string().min(1));
export const photoOutput = z.object({
  task: text(300).default(""), method: text(400).default(""),
  examples: z.array(z.object({ question: nonempty(400), answer: text(200) })).min(1).max(30).transform((a) => a.slice(0, 5)),
});
export const notesOutput = z.object({
  title: text(80).default(""),
  cards: z.array(z.object({ front: nonempty(200), back: nonempty(300) })).min(1).max(40).transform((a) => a.slice(0, 12)),
});
export const oralOutput = z.object({
  score: z.number().finite().transform((n) => Math.min(10, Math.max(0, Math.round(n)))),
  right: z.array(text(200)).max(30).transform((a) => a.slice(0, 6)).default([]),
  missing: z.array(text(200)).max(30).transform((a) => a.slice(0, 6)).default([]),
  advice: text(300).default(""),
});
export const distractorOutput = z.object({ wrong: z.array(z.array(nonempty(120)).max(10)).max(12) });

export function parseAiOutput<T>(reply: string, schema: z.ZodType<T>): T | null {
  const parsed = schema.safeParse(extractJson(reply));
  return parsed.success ? parsed.data : null;
}
