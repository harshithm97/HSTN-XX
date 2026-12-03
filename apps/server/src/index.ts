import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';
import Database from 'better-sqlite3';
import { nanoid } from 'nanoid';
import { randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Envelope, RoomCreateResponse } from '@hstn/protocol';

const dir = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DATABASE_PATH || join(dir, '../data/hstn.sqlite');
mkdirSync(dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.exec(`
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY, join_code TEXT UNIQUE NOT NULL, secret TEXT NOT NULL,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY, room_id TEXT NOT NULL, name TEXT NOT NULL,
  kind TEXT NOT NULL, public_key TEXT NOT NULL, last_seen INTEGER NOT NULL,
  FOREIGN KEY(room_id) REFERENCES rooms(id)
);
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY, room_id TEXT NOT NULL, sender_id TEXT NOT NULL,
  sequence INTEGER NOT NULL, timestamp INTEGER NOT NULL, type TEXT NOT NULL,
  payload TEXT NOT NULL, signature TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS events_room_seq ON events(room_id, sequence);
`);

const app = Fastify({ logger: true });
await app.register(cors, { origin: process.env.ALLOWED_ORIGIN?.split(',') || true });
await app.register(rateLimit, { max: 120, timeWindow: '1 minute' });
await app.register(websocket);

const sockets = new Map<string, Set<{ send(data: string): void }>>();

app.get('/health', async () => ({ ok: true, protocol: '1.0', time: Date.now() }));

app.post('/api/rooms', async () => {
  const roomId = nanoid(12);
  const joinCode = randomBytes(4).toString('hex').toUpperCase();
  const secret = randomBytes(32).toString('hex');
  const now = Date.now();
  const expiresAt = now + 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO rooms VALUES (?, ?, ?, ?, ?)').run(roomId, joinCode, secret, now, expiresAt);
  const token = createHmac('sha256', process.env.ROOM_SECRET || secret).update(`${roomId}.${secret}`).digest('hex');
  return { roomId, joinCode, expiresAt, token } satisfies RoomCreateResponse & { token: string };
});

app.post<{ Body: { joinCode: string; device: { id: string; name: string; kind: string; publicKey: string } } }>('/api/rooms/join', async (req, reply) => {
  const row = db.prepare('SELECT * FROM rooms WHERE join_code = ? AND expires_at > ?').get(req.body.joinCode.toUpperCase(), Date.now()) as any;
  if (!row) return reply.code(404).send({ error: { code: 'ROOM_NOT_FOUND', message: 'Invalid or expired room code' } });
  db.prepare('INSERT OR REPLACE INTO devices VALUES (?, ?, ?, ?, ?, ?)').run(req.body.device.id, row.id, req.body.device.name, req.body.device.kind, req.body.device.publicKey, Date.now());
  const token = createHmac('sha256', process.env.ROOM_SECRET || row.secret).update(`${row.id}.${req.body.device.id}.${row.secret}`).digest('hex');
  return { roomId: row.id, token };
});

app.get<{ Params: { roomId: string } }>('/api/rooms/:roomId/events', async (req, reply) => {
  const token = req.headers['x-device-token'];
  if (!token) return reply.code(401).send({ error: { code: 'UNAUTHORIZED', message: 'Missing device token' } });
  const rows = db.prepare('SELECT * FROM events WHERE room_id = ? ORDER BY sequence ASC LIMIT 1000').all(req.params.roomId) as any[];
  return rows.map(r => ({ id: r.id, roomId: r.room_id, senderId: r.sender_id, sequence: r.sequence, timestamp: r.timestamp, type: r.type, payload: JSON.parse(r.payload), signature: r.signature }));
});

app.register(async instance => {
  instance.get('/ws', { websocket: true }, (socket, req) => {
    const url = new URL(req.url, 'http://localhost');
    const roomId = url.searchParams.get('roomId');
    const token = url.searchParams.get('token');
    const deviceId = url.searchParams.get('deviceId');
    if (!roomId || !token || !deviceId) return socket.close(4001, 'Missing credentials');
    const room = db.prepare('SELECT * FROM rooms WHERE id = ? AND expires_at > ?').get(roomId, Date.now()) as any;
    if (!room) return socket.close(4002, 'Invalid room');
    const set = sockets.get(roomId) || new Set();
    set.add(socket); sockets.set(roomId, set);

    socket.on('message', raw => {
      try {
        const event = JSON.parse(raw.toString()) as Envelope;
        if (event.roomId !== roomId || event.senderId !== deviceId) return socket.close(4003, 'Envelope identity mismatch');
        if (!Number.isInteger(event.sequence) || event.sequence < 1) return;
        db.prepare('INSERT OR IGNORE INTO events VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .run(event.id, roomId, deviceId, event.sequence, event.timestamp, event.type, JSON.stringify(event.payload), event.signature);
        db.prepare('UPDATE devices SET last_seen = ? WHERE id = ?').run(Date.now(), deviceId);
        const encoded = JSON.stringify(event);
        for (const peer of set) if (peer !== socket) peer.send(encoded);
      } catch (error) {
        app.log.warn(error);
      }
    });
    socket.on('close', () => set.delete(socket));
  });
});

await app.register(fastifyStatic, { root: join(dir, '../../web/public'), prefix: '/app/' });

const port = Number(process.env.PORT || 3000);
await app.listen({ port, host: process.env.HOST || '0.0.0.0' });
