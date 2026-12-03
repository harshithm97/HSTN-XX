export type DeviceKind = 'glasses' | 'phone' | 'desktop' | 'tablet' | 'server' | 'custom';

export interface DeviceInfo {
  id: string;
  name: string;
  kind: DeviceKind;
  platform: string;
  publicKey: string;
}

export interface Envelope {
  id: string;
  roomId: string;
  senderId: string;
  sequence: number;
  timestamp: number;
  type: 'presence' | 'state' | 'command' | 'chat' | 'transcript' | 'snapshot' | 'action' | 'ack';
  payload: Record<string, unknown>;
  signature: string;
}

export interface RoomCreateResponse {
  roomId: string;
  joinCode: string;
  expiresAt: number;
}

export interface ErrorResponse {
  error: { code: string; message: string };
}

export const PROTOCOL_VERSION = '1.0';

export function assertEnvelope(value: unknown): asserts value is Envelope {
  if (!value || typeof value !== 'object') throw new Error('Invalid envelope');
  const e = value as Partial<Envelope>;
  if (typeof e.id !== 'string' || typeof e.roomId !== 'string' || typeof e.senderId !== 'string') throw new Error('Invalid envelope identity');
  if (!Number.isInteger(e.sequence) || !Number.isInteger(e.timestamp)) throw new Error('Invalid envelope metadata');
  if (typeof e.signature !== 'string' || typeof e.payload !== 'object' || e.payload === null) throw new Error('Invalid envelope payload');
}
