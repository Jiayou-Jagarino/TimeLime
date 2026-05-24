import { getProfileHistory } from '../server/db.js';
import { evaluateAhaNode } from '../server/aha_detection.js';

async function debug() {
    const userId = 'active_alex';
    const history = getProfileHistory(userId);
    console.log(`--- History for ${userId} ---`);
    const recentEvents = history.map(e => ({
        type: e.type,
        payload: JSON.parse(e.payload || '{}'),
        timestamp: e.timestamp,
        url: e.url
    }));
    
    recentEvents.forEach((e, i) => {
        console.log(`${i+1}. ${e.type}: ${JSON.stringify(e.payload)}`);
    });

    console.log('\n--- Evaluating with Aha! Engine ---');
    const result = await evaluateAhaNode(recentEvents);
    console.log('Result:', JSON.stringify(result, null, 2));
}

debug();
