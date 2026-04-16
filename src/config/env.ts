import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  API_TOKEN: z.string().min(8, 'API_TOKEN must be at least 8 chars'),
  WEATHERSTACK_API_KEY: z.string().min(1),
  WEATHERSTACK_BASE_URL: z.string().url().default('http://api.weatherstack.com'),
  WEATHERSTACK_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
});

export type Env = z.infer<typeof envSchema>;

function load(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ');
    throw new Error(`Invalid environment variables:\n  ${issues}`);
  }
  return parsed.data;
}

export const env = load();
