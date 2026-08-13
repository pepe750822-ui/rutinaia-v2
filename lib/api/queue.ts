import { appStorage } from '../storage/mmkv';
import { logger } from '../../utils/logger';

const QUEUE_KEY = 'offline_sync_queue_v1';
const MAX_QUEUE = 200;

export interface QueuedOperation {
  id: string;
  table: string;
  method: 'insert' | 'upsert' | 'delete';
  payload: Record<string, unknown>;
  queuedAt: string;
}

export function readQueue(): QueuedOperation[] {
  const raw = appStorage.getString(QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as QueuedOperation[];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueuedOperation[]): void {
  appStorage.set(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE)));
}

export function enqueueOperation(op: Omit<QueuedOperation, 'id' | 'queuedAt'>): void {
  const entry: QueuedOperation = {
    ...op,
    id: `${op.table}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    queuedAt: new Date().toISOString(),
  };
  const queue = readQueue();
  queue.push(entry);
  writeQueue(queue);
  logger.info('Operación encolada para sincronizar', entry);
}

export function removeQueued(id: string): void {
  writeQueue(readQueue().filter((op) => op.id !== id));
}

export function pendingCount(): number {
  return readQueue().length;
}

/**
 * Intenta vaciar la cola. Requiere una función que reciba una operación
 * y lance un error si no pudo completarse.
 */
export async function flushQueue(
  process: (op: QueuedOperation) => Promise<void>,
): Promise<{ synced: number; failed: number }> {
  const queue = readQueue();
  let synced = 0;
  let failed = 0;
  for (const op of queue) {
    try {
      await process(op);
      removeQueued(op.id);
      synced += 1;
    } catch (error) {
      failed += 1;
      logger.warn(`Sincronización pendiente: ${op.id}`, error);
    }
  }
  return { synced, failed };
}