export type Kind =
  | 'sent'
  | 'paid'
  | 'paybill'
  | 'received'
  | 'fuliza_repay'
  | 'fuliza_borrow';

/** One SMS, understood. Fields are optional because each message type carries different data. */
export interface ParsedMessage {
  code: string;
  kind: Kind;
  amount: number;
  party?: string;
  phone?: string;
  account?: string;
  occurredAt?: number; // epoch ms; Fuliza repayment SMS carry no date
  balance?: number;
  cost?: number;
  fee?: number;
  outstanding?: number;
  dueAt?: number;
}

export interface RawSms {
  body: string;
  date: number; // epoch ms the phone received it
  address?: string; // sender id, e.g. "MPESA"
  line?: string; // which SIM/line received it, when the phone tells us
}
