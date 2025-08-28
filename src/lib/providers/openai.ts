import OpenAI from 'openai';
import { env } from '@/lib/env';

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

export async function planWithOpenAI(prompt: string, context: unknown) {
  const schema = {
    name: 'Plan',
    schema: {
      type: 'object',
      properties: {
        actions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['WRITE_FILE','APPEND_FILE','DELETE','MKDIR','CALL_HTTP','RUN_BUILD','DEPLOY','TAG_BIN'] },
              path: { type: 'string' },
              content: { type: 'string' },
              bin: { type: 'string' },
              url: { type: 'string' },
              method: { type: 'string', enum: ['GET','POST','PUT','PATCH','DELETE'] },
              body: { type: 'object' },
              headers: { type: 'object' }
            },
            required: ['type'],
            additionalProperties: true
          }
        },
        notes: { type: 'string' }
      },
      required: ['actions']
    }
  } as const;

  const res = await client.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      { role: 'system', content: `You are a code-and-ops planner for a local single-user studio. Output ONLY the JSON that matches the provided schema. Prefer small, testable steps.` },
      { role: 'user', content: prompt },
      { role: 'system', content: 'Context: ' + JSON.stringify(context).slice(0, 20000) }
    ],
    response_format: { type: 'json_schema', json_schema: schema }
  });

  const text = res.output_text || '{}';
  return JSON.parse(text);
}
