jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  const MMKV = jest.fn().mockImplementation(() => ({
    set: jest.fn((key: string, value: string) => store.set(key, value)),
    getString: jest.fn((key: string) => store.get(key)),
    getNumber: jest.fn((key: string) => {
      const raw = store.get(key);
      return raw === undefined ? undefined : Number(raw);
    }),
    getBoolean: jest.fn((key: string) => {
      const raw = store.get(key);
      return raw === undefined ? undefined : raw === 'true';
    }),
    delete: jest.fn((key: string) => store.delete(key)),
    getAllKeys: jest.fn(() => Array.from(store.keys())),
    clearAll: jest.fn(() => store.clear()),
  }));
  return { MMKV };
});

jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

const now = jest.fn(() => 1700000000000);
jest.spyOn(Date, 'now').mockImplementation(now);
jest.useFakeTimers();

global.__reanimatedWorkletInit = jest.fn();