import type { RawSms } from '../parser/types';

export interface SmsQuery {
  sinceMs: number;
  senders: string[];
}

/** Implemented by the Android adapter in the app, and by a fake in tests. */
export interface SmsSource {
  hasPermission(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
  read(query: SmsQuery): Promise<RawSms[]>;
}
