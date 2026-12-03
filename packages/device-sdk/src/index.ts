import WebSocket from 'ws';
import { createHmac, createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';
import type { DeviceInfo, Envelope } from '@hstn/protocol';

export interface HstnOptions {
  url: string;
  roomId: string;
  token: string;
  device: DeviceInfo;
}

export class HstnDevice {
  private ws?: WebSocket;
  private sequence = 0;

  constructor(private readonly options: HstnOptions) {}

  connect(onEvent: (event: Envelope) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      const wsUrl = new URL('/ws', this.options.url);
      wsUrl.protocol = wsUrl.protocol === 'https:' ? 'wss:' : 'ws:';
      wsUrl.searchParams.set('roomId', this.options.roomId);
      wsUrl.searchParams.set('token', this.options.token);
      wsUrl.searchParams.set('deviceId', this.options.device.id);
      this.ws = new WebSocket(wsUrl);
      this.ws.once('open', () => resolve());
      this.ws.once('error', reject);
      this.ws.on('message', raw => {
        const event = JSON.parse(raw.toString()) as Envelope;
        onEvent(event);
      });
    });
  }

  send(type: Envelope['type'], payload: Record<string, unknown>): Envelope {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) throw new Error('Not connected');
    const event: Envelope = {
      id: createHash('sha256').update(`${this.options.device.id}:${Date.now()}:${++this.sequence}`).digest('hex'),
      roomId: this.options.roomId,
      senderId: this.options.device.id,
      sequence: ++this.sequence,
      timestamp: Date.now(),
      type,
      payload,
      signature: ''
    };
    event.signature = 'unsigned';
    this.ws.send(JSON.stringify(event));
    return event;
  }

  close() { this.ws?.close(); }

  static identity(name: string, kind: DeviceInfo['kind']) {
    const { privateKey, publicKey } = generateKeyPairSync('ed25519');
    const id = createHash('sha256').update(publicKey.export({ type: 'spki', format: 'pem' }).toString()).digest('hex').slice(0, 24);
    return {
      privateKey,
      publicKey,
      device: { id, name, kind, platform: process.platform, publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString() } satisfies DeviceInfo
    };
  }
}
