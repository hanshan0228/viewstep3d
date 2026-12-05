import { AsyncLocalStorage } from 'node:async_hooks';
import process from 'node:process';

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface CloudflareContextStore {
  env: Record<string, unknown>;
  ctx: ExecutionContext;
  cf?: unknown;
  request: Request;
}

const contextAls = new AsyncLocalStorage<CloudflareContextStore>();
let envPopulated = false;

function populateProcessEnv(env: Record<string, unknown>) {
  if (envPopulated || !env) return;
  envPopulated = true;
  for (const [k, v] of Object.entries(env)) {
    if (typeof v === 'string' && !(k in process.env)) {
      process.env[k] = v;
    }
  }
}

export function runWithCloudflareContext<T>(
  request: Request,
  env: Record<string, unknown>,
  ctx: ExecutionContext,
  fn: () => Promise<T>
): Promise<T> {
  populateProcessEnv(env);
  return contextAls.run(
    { env, ctx, cf: (request as Request & { cf?: unknown }).cf, request },
    fn
  );
}

export async function getCloudflareContext(_opts?: { async?: boolean }) {
  const store = contextAls.getStore();
  if (!store) return undefined;
  return { env: store.env, ctx: store.ctx, cf: store.cf };
}

function parseCookies(header: string | null) {
  const map = new Map<string, string>();
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const raw = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      map.set(name, decodeURIComponent(raw));
    } catch {
      map.set(name, raw);
    }
  }
  return map;
}

export async function cookies() {
  const store = contextAls.getStore();
  const parsed = parseCookies(store?.request.headers.get('cookie') ?? null);
  return {
    get(name: string) {
      const value = parsed.get(name);
      return value === undefined ? undefined : { name, value };
    },
    has(name: string) {
      return parsed.has(name);
    },
  };
}

export class NextURL extends URL {
  clone(): NextURL {
    return new NextURL(this.href);
  }
}

export class NextRequest extends Request {
  nextUrl: NextURL;
  private _cookies?: Map<string, string>;

  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(input, init);
    this.nextUrl = new NextURL(this.url);
  }

  get cookies() {
    if (!this._cookies) {
      this._cookies = parseCookies(this.headers.get('cookie'));
    }
    const map = this._cookies;
    return {
      get(name: string) {
        const value = map.get(name);
        return value === undefined ? undefined : { name, value };
      },
      has(name: string) {
        return map.has(name);
      },
    };
  }
}

interface CookieOptions {
  name?: string;
  value?: string;
  httpOnly?: boolean;
  sameSite?: 'lax' | 'strict' | 'none' | boolean;
  path?: string;
  maxAge?: number;
  secure?: boolean;
}

function serializeCookie(name: string, value: string, opts: CookieOptions = {}): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${opts.path || '/'}`);
  if (typeof opts.maxAge === 'number') parts.push(`Max-Age=${Math.floor(opts.maxAge)}`);
  if (opts.httpOnly) parts.push('HttpOnly');
  if (opts.secure) parts.push('Secure');
  if (opts.sameSite && typeof opts.sameSite === 'string') {
    const s = opts.sameSite[0].toUpperCase() + opts.sameSite.slice(1).toLowerCase();
    parts.push(`SameSite=${s}`);
  }
  return parts.join('; ');
}

export class NextResponse extends Response {
  get cookies() {
    const headers = this.headers;
    return {
      set(nameOrOpts: string | (CookieOptions & { name: string; value: string }), value?: string, opts?: CookieOptions) {
        if (typeof nameOrOpts === 'string') {
          headers.append('Set-Cookie', serializeCookie(nameOrOpts, value ?? '', opts));
        } else {
          headers.append('Set-Cookie', serializeCookie(nameOrOpts.name, nameOrOpts.value, nameOrOpts));
        }
      },
      delete(name: string) {
        headers.append('Set-Cookie', serializeCookie(name, '', { path: '/', maxAge: 0 }));
      },
    };
  }

  static json(data: unknown, init?: ResponseInit) {
    const headers = new Headers(init?.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
    }
    return new NextResponse(JSON.stringify(data), { ...init, headers });
  }

  static redirect(url: string | URL, statusOrInit: number | ResponseInit = 307) {
    const init: ResponseInit =
      typeof statusOrInit === 'number' ? { status: statusOrInit } : statusOrInit;
    const headers = new Headers(init.headers);
    headers.set('Location', url instanceof URL ? url.href : String(url));
    return new NextResponse(null, { ...init, status: init.status ?? 307, headers });
  }

  static next() {
    return new NextResponse(null, { status: 200 });
  }
}
