import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db, { insertEvent, updateProfileStatus, getAllProfiles, getProfileHistory } from './db.js';
import { runSherpaCron } from './sherpa.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.TIMELIME_SECRET_KEY || 'lime_dev_key';

// Ingest endpoint - accepts batched events from timelime.js
app.post('/api/ingest', (req, res) => {
    const key = req.headers['x-api-key'];
    if (key !== API_KEY) {
        return res.status(401).send({ error: 'Unauthorized: Invalid or missing API Key' });
    }

    const batch = req.body;
    if (!Array.isArray(batch)) return res.status(400).send({ error: 'Expected array' });

    batch.forEach(evt => {
        insertEvent(evt);
        console.log(`[Ingest] ${evt.type} from ${evt.user_context?.sessionId?.substring(0,10)}...`);
    });

    res.status(200).send({ ok: true, count: batch.length });
});

// Dashboard polling endpoint - returns live profiles from SQLite
app.get('/api/profiles', (req, res) => {
    res.json(getAllProfiles());
});

app.get('/api/interventions', (req, res) => {
    try {
        const list = db.prepare('SELECT * FROM interventions ORDER BY timestamp DESC').all();
        res.json(list);
    } catch (err) {
        console.error('[API] Interventions fetch failed:', err.message);
        res.status(500).send({ error: err.message });
    }
});

// Event history for a specific user (used by Sherpa AI analysis)
app.get('/api/profiles/:id/events', (req, res) => {
    res.json(getProfileHistory(req.params.id));
});

// Allow updating a profile's Zest status (called by Sherpa cron)
app.patch('/api/profiles/:id', (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).send({ error: 'Missing status' });
    updateProfileStatus(req.params.id, status);
    res.send({ ok: true });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`[TimeLime] Control Plane running → http://localhost:${PORT}`);
    setInterval(runSherpaCron, 10000);
});
