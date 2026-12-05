export interface MockJob {
  id: string;
  userId: string;
  jobType: 'image_to_3d' | 'ai_render' | 'cad_ai';
  provider: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  prompt?: string;
  costCredits: number;
  previewUrl?: string;
  outputUrl?: string;
  isUnlocked: boolean;
  createdAt: number;
}

interface MockStore {
  creditsByUser: Map<string, number>;
  planByUser: Map<string, 'free' | 'starter' | 'pro' | 'studio'>;
  jobs: Map<string, MockJob>;
  processedEvents: Set<string>;
}

const g = globalThis as unknown as { __stepcraftMockStore?: MockStore };

export function getMockStore(): MockStore {
  if (!g.__stepcraftMockStore) {
    g.__stepcraftMockStore = {
      creditsByUser: new Map([['demo-user', 20]]),
      planByUser: new Map([['demo-user', 'free']]),
      jobs: new Map(),
      processedEvents: new Set(),
    };
  }
  return g.__stepcraftMockStore;
}

export function getMockCredits(userId: string): number {
  const store = getMockStore();
  if (!store.creditsByUser.has(userId)) {
    store.creditsByUser.set(userId, 20);
  }
  return store.creditsByUser.get(userId)!;
}

export function deductMockCredits(userId: string, amount: number): number {
  const store = getMockStore();
  const cur = getMockCredits(userId);
  if (cur < amount) {
    throw new Error('INSUFFICIENT_CREDITS');
  }
  const next = cur - amount;
  store.creditsByUser.set(userId, next);
  return next;
}
