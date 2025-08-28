import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  OPENAI_API_KEY: z.string().min(10),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  ANTHROPIC_API_KEY: z.string().optional(),
  FAL_KEY: z.string().optional(),
  ELEVENLABS_API_KEY: z.string().optional(),
  DEPLOY_TARGET: z.enum(['none','cloudflare','vercel']).default('none'),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_PROJECT: z.string().optional(),
  ALLOWED_HTTP_DOMAINS: z.string().default('')
});

export type AppEnv = z.infer<typeof schema>;
export const env: AppEnv = schema.parse(process.env);

export const allowedDomains = new Set(
  env.ALLOWED_HTTP_DOMAINS
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
);
