/**
 * Cloudflare D1 HTTP API client.
 * Works from any Node.js / Serverless / Edge runtime when CLOUDFLARE_ACCOUNT_ID,
 * CLOUDFLARE_D1_DATABASE_ID, and CLOUDFLARE_API_TOKEN are configured.
 */

export function isD1Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_D1_DATABASE_ID &&
      process.env.CLOUDFLARE_API_TOKEN
  );
}

export async function queryD1<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (!isD1Configured()) {
    throw new Error('Cloudflare D1 is not configured');
  }

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const dbId = process.env.CLOUDFLARE_D1_DATABASE_ID!;
  const token = process.env.CLOUDFLARE_API_TOKEN!;

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sql, params }),
    }
  );

  if (!res.ok) {
    throw new Error(`D1 HTTP ${res.status}: ${await res.text()}`);
  }

  const json = (await res.json()) as {
    success: boolean;
    result?: Array<{ results?: T[] }>;
    errors?: Array<{ message: string }>;
  };

  if (!json.success) {
    throw new Error(json.errors?.[0]?.message || 'D1 query failed');
  }

  return json.result?.[0]?.results || [];
}
