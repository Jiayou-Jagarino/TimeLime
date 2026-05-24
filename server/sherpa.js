import { getAllProfiles, updateProfileStatus, getProfileHistory } from './db.js';
import { evaluateAhaNode } from './aha_detection.js';
import { sendSherpaNudge } from './email.js';

// Track which users have been nudged in this session (prevent spam)
const NUDGED_USERS = new Set();

export async function runSherpaCron() {
    const profiles = getAllProfiles();
    if (profiles.length === 0) return;

    console.log(`[Sherpa] Evaluating ${profiles.length} profile(s)...`);

    for (const profile of profiles) {
        const timeSinceActive = Date.now() - profile.last_active;
        const secondsIdle = timeSinceActive / 1000;

        // ANTI-NUDGE: User just did something — leave them completely alone
        if (secondsIdle < 5) continue;

        const history = getProfileHistory(profile.id);
        const recentEvents = history.map(e => ({
            type: e.type,
            payload: JSON.parse(e.payload || '{}'),
            timestamp: e.timestamp,
            url: e.url
        }));

        const ahaResult = await evaluateAhaNode(recentEvents);

        if (ahaResult.isAha) {
            // User hit Aha! — rescue them from Yellow if they were stalling
            if (profile.status !== 'Green') {
                console.log(`[Sherpa] ✅ Aha! confirmed for ${profile.id}: ${ahaResult.reasoning}`);
                updateProfileStatus(profile.id, 'Green');
            }
        } else if (secondsIdle > 60 && !NUDGED_USERS.has(profile.id)) {
            // User is mathematically stalled — trigger intervention
            console.log(`[Sherpa] ⚠️  Stall for ${profile.id} (${secondsIdle.toFixed(0)}s idle). Action: ${ahaResult.action}`);
            updateProfileStatus(profile.id, 'Yellow');

            if (ahaResult.action === 'EMAIL_NUDGE') {
                // Extract user email from identity if available, else log intent
                const userEmail = profile.email || null;
                if (userEmail) {
                    await sendSherpaNudge(userEmail, profile, recentEvents);
                    NUDGED_USERS.add(profile.id);
                } else {
                    console.log(`[Sherpa] 📭 Would email ${profile.id} — no email on record yet. Wire timelime.identify() to collect.`);
                }
            }
        }
    }
}
