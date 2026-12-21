/** رابط قاعدة البيانات: DATABASE_URL، أو الاسم اللي تحطه Vercel/Neon وقت الربط (مثل STORAGE_DATABASE_URL أو POSTGRES_URL) */
export function databaseUrl(): string | undefined {
  const env = process.env;
  if (env.DATABASE_URL) return env.DATABASE_URL;
  if (env.POSTGRES_URL) return env.POSTGRES_URL;
  const key = Object.keys(env).find((k) => /(_DATABASE_URL|_POSTGRES_URL)$/.test(k) && env[k]);
  return key ? env[key] : undefined;
}
