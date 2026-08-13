import { MMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';
import { MMKV_IDS } from '../../utils/constants';
import { logger } from '../../utils/logger';

let mmkvAvailable = true;
let mmkvInitError: string | undefined;

function createStores(): Record<string, MMKV> {
  const stores: Record<string, MMKV> = {};
  try {
    if (!MMKV) {
      throw new Error('react-native-mmkv no está vinculado al ejecutable');
    }
    for (const id of Object.values(MMKV_IDS)) {
      stores[id] = new MMKV({ id });
    }
  } catch (error) {
    mmkvAvailable = false;
    mmkvInitError = error instanceof Error ? error.message : String(error);
    logger.warn('MMKV no disponible, se usará AsyncStorage como fallback', mmkvInitError);
  }
  return stores;
}

const stores = createStores();

export function isMMKVAvailable(): boolean {
  return mmkvAvailable;
}

export function getMMKVInitError(): string | undefined {
  return mmkvInitError;
}

export interface KeyValueStore {
  getString(key: string): string | undefined;
  getNumber(key: string): number | undefined;
  getBoolean(key: string): boolean | undefined;
  set(key: string, value: string | number | boolean): void;
  delete(key: string): void;
  getAllKeys(): string[];
  clearAll(): void;
}

export function getStorage(id: string): KeyValueStore {
  if (mmkvAvailable && stores[id]) {
    return stores[id] as unknown as KeyValueStore;
  }
  return asyncFallback;
}

const memoryCache = new Map<string, string>();

const asyncFallback: KeyValueStore = {
  getString(key) {
    return memoryCache.get(key);
  },
  getNumber(key) {
    const raw = memoryCache.get(key);
    return raw === undefined ? undefined : Number(raw);
  },
  getBoolean(key) {
    const raw = memoryCache.get(key);
    return raw === undefined ? undefined : raw === 'true';
  },
  set(key, value) {
    memoryCache.set(key, String(value));
  },
  delete(key) {
    memoryCache.delete(key);
  },
  getAllKeys() {
    return Array.from(memoryCache.keys());
  },
  clearAll() {
    memoryCache.clear();
  },
};

export const appStorage: KeyValueStore = getStorage(MMKV_IDS.cache);

export const zustandStorage: StateStorage = {
  getItem: async (name) => {
    const value = appStorage.getString(name);
    return value ?? null;
  },
  setItem: async (name, value) => {
    appStorage.set(name, value);
    if (!mmkvAvailable) {
      await AsyncStorage.setItem(`zustand:${name}`, value);
    }
  },
  removeItem: async (name) => {
    appStorage.delete(name);
    if (!mmkvAvailable) {
      await AsyncStorage.removeItem(`zustand:${name}`);
    }
  },
};

export async function hydrateFromAsyncStorage(): Promise<void> {
  if (mmkvAvailable) return;
  const keys = await AsyncStorage.getAllKeys();
  const prefix = 'zustand:';
  const target = keys.filter((k) => k.startsWith(prefix));
  const pairs = await AsyncStorage.multiGet(target);
  for (const [key, value] of pairs) {
    if (value != null) {
      memoryCache.set(key.slice(prefix.length), value);
    }
  }
}