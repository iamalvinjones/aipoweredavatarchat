import { env } from '@/lib/env';
import { planWithOpenAI } from './openai';

// future: add Anthropic/FAL routing
export async function makePlan(prompt: string, context: unknown) {
  return planWithOpenAI(prompt, context);
}
