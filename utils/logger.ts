export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

const MAX_LOGS = 500;

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

export class Logger {
  private static memory: LogEntry[] = [];

  private static push(level: LogLevel, message: string, data?: unknown): void {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
    };
    Logger.memory.push(entry);
    if (Logger.memory.length > MAX_LOGS) {
      Logger.memory = Logger.memory.slice(-MAX_LOGS);
    }
    if (__DEV__) {
      const color =
        level === LogLevel.ERROR ? 'red' : level === LogLevel.WARN ? 'orange' : 'gray';
      // eslint-disable-next-line no-console
      console.log(`%c[${level.toUpperCase()}] ${message}`, `color: ${color}`, data ?? '');
    }
  }

  static debug(message: string, data?: unknown): void {
    Logger.push(LogLevel.DEBUG, message, data);
  }

  static info(message: string, data?: unknown): void {
    Logger.push(LogLevel.INFO, message, data);
  }

  static warn(message: string, data?: unknown): void {
    Logger.push(LogLevel.WARN, message, data);
  }

  static error(message: string, data?: unknown): void {
    Logger.push(LogLevel.ERROR, message, data);
  }

  static getLogs(): LogEntry[] {
    return [...Logger.memory];
  }
}

export const logger = Logger;