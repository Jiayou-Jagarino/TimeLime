import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '../timelime.db');

const db = new Database(DB_PATH);

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    session_id TEXT,
    type TEXT,
    payload TEXT,
    url TEXT,
    timestamp INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT,
    status TEXT DEFAULT 'Green',
    last_active INTEGER,
    event_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS interventions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    type TEXT,
    subject TEXT,
    body TEXT,
    timestamp INTEGER
  );
`);

export function insertEvent(evt) {
    const uid = evt.user_context?.userId || evt.user_context?.sessionId;
    if (!uid) return;

    db.prepare(`
        INSERT INTO events (user_id, session_id, type, payload, url, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        evt.user_context?.userId || null,
        evt.user_context?.sessionId,
        evt.type,
        JSON.stringify(evt.payload || {}),
        evt.url,
        evt.timestamp
    );

    // Upsert the profile
    const email = evt.user_context?.email || (evt.user_context?.userId?.includes('@') ? evt.user_context.userId : null);
    const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(uid);
    if (existing) {
        // RESCUE: If the user was marked as Stalled but just performed an action, 
        // put them back in Green immediately without waiting for the next AI cron run.
        db.prepare('UPDATE profiles SET last_active = ?, event_count = event_count + 1, email = COALESCE(email, ?), status = CASE WHEN status = "Yellow" THEN "Green" ELSE status END WHERE id = ?')
          .run(evt.timestamp, email, uid);
    } else {
        db.prepare('INSERT INTO profiles (id, email, status, last_active, event_count) VALUES (?, ?, ?, ?, ?)')
          .run(uid, email, 'Green', evt.timestamp, 1);
    }
}

export function updateProfileStatus(uid, status) {
    db.prepare('UPDATE profiles SET status = ? WHERE id = ?').run(status, uid);
}

export function getAllProfiles() {
    return db.prepare('SELECT * FROM profiles').all();
}

export function getProfileHistory(uid) {
    return db.prepare('SELECT * FROM events WHERE user_id = ? OR session_id = ? ORDER BY timestamp DESC LIMIT 50')
             .all(uid, uid);
}

export function logIntervention(uid, type, subject, body) {
    db.prepare(`
        INSERT INTO interventions (user_id, type, subject, body, timestamp)
        VALUES (?, ?, ?, ?, ?)
    `).run(uid, type, subject, body, Date.now());
}

export function getAllInterventions() {
    return db.prepare('SELECT * FROM interventions ORDER BY timestamp DESC').all();
}

export default db;
