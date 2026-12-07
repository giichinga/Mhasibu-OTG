import SmsAndroid from 'react-native-get-sms-android';
import { PermissionsAndroid, Platform, type Permission } from 'react-native';
import type { SmsQuery, SmsSource } from '../../core/import/sms';
import type { RawSms } from '../../core/parser/types';

const PAGE_SIZE = 500;
const READ_SMS: Permission = 'android.permission.READ_SMS';

interface SmsRow {
  address?: string;
  body: string;
  date: string | number;
  sub_id?: string | number;
}

function listPage(address: string, sinceMs: number, indexFrom: number): Promise<SmsRow[]> {
  const filter = { box: 'inbox', address, minDate: sinceMs, maxCount: PAGE_SIZE, indexFrom };
  return new Promise((resolve, reject) => {
    SmsAndroid.list(
      JSON.stringify(filter),
      (error) => reject(new Error(error)),
      (_count, json) => resolve(JSON.parse(json) as SmsRow[]),
    );
  });
}

function toRaw(row: SmsRow): RawSms {
  return {
    body: row.body,
    date: Number(row.date),
    address: row.address,
    line: row.sub_id === undefined ? undefined : `sim:${row.sub_id}`,
  };
}

async function readAll(address: string, sinceMs: number): Promise<RawSms[]> {
  const out: RawSms[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = await listPage(address, sinceMs, from);
    out.push(...page.map(toRaw));
    if (page.length < PAGE_SIZE) return out;
  }
}

export class AndroidSms implements SmsSource {
  async hasPermission(): Promise<boolean> {
    return Platform.OS === 'android' && (await PermissionsAndroid.check(READ_SMS));
  }

  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    const result = await PermissionsAndroid.request(READ_SMS, {
      title: 'Read M-PESA messages',
      message: 'The app reads your M-PESA messages on this phone to track spending. Nothing leaves your device.',
      buttonPositive: 'Allow',
    });
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }

  async read({ sinceMs, senders }: SmsQuery): Promise<RawSms[]> {
    const perSender = await Promise.all(senders.map((s) => readAll(s, sinceMs)));
    return perSender.flat();
  }
}
