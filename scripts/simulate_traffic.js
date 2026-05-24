const API_KEY = 'lime_dev_key';
const INGEST_URL = 'http://localhost:3000/api/ingest';
const PROFILES_URL = 'http://localhost:3000/api/profiles';

async function logProfiles() {
    try {
        const res = await fetch(PROFILES_URL);
        const data = await res.json();
        console.log('\n--- Current Lime Grove State ---');
        data.forEach(p => {
            console.log(`User: ${p.id.substring(0,12)}... | Status: ${p.status} | Last Active: ${new Date(p.last_active).toLocaleTimeString()}`);
        });
        console.log('-------------------------------\n');
    } catch (e) { console.error('Failed to fetch profiles', e.message); }
}

async function sendBatch(user, events) {
    const payload = events.map(e => ({
        type: e.type,
        payload: e.data || {},
        timestamp: Date.now(),
        url: e.url || 'http://mock-saas.com/dashboard',
        user_context: {
            sessionId: user.sessionId,
            userId: user.userId,
            email: user.email
        }
    }));

    try {
        const res = await fetch(INGEST_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        console.log(`[Sim] Injected ${events.length} events for ${user.userId}: ${result.ok ? 'Success' : 'Failed'}`);
    } catch (e) { console.error(`[Sim] Error for ${user.userId}:`, e.message); }
}

async function runSimulation() {
    console.log('🚀 Starting TimeLime Multi-User Simulation...');
    
    const users = {
        active: { sessionId: 'sid_sim_active', email: 'poweruser@gmail.com', userId: 'active_alex' },
        stalled: { sessionId: 'sid_sim_stalled', email: 'stalled_steve@yahoo.com', userId: 'stalled_steve' },
        vip: { sessionId: 'sid_sim_vip', email: 'ceo@bigcorp.com', userId: 'vip_vicky' }
    };

    // 1. Initial Activity
    await sendBatch(users.active, [
        { type: 'navigate', url: 'http://app.com/home' },
        { type: 'click', data: { text: 'Get Started' } }
    ]);

    await sendBatch(users.stalled, [
        { type: 'navigate', url: 'http://app.com/home' },
        { type: 'click', data: { text: 'View Pricing' } }
    ]);

    await sendBatch(users.vip, [
        { type: 'navigate', url: 'http://app.com/login' },
        { type: 'click', data: { text: 'Sign Up for Enterprise' } }
    ]);

    await logProfiles();

    console.log('⏳ Waiting 12 seconds for Sherpa to process initial states...');
    await new Promise(r => setTimeout(r, 12000));

    // 2. Continuous Activity vs Stalling
    console.log('⚡ User [active_alex] continues to Aha! Moment...');
    await sendBatch(users.active, [
        { type: 'click', data: { text: 'Setup Integration' } },
        { type: 'click', data: { text: 'Connect Database' } },
        { type: 'click', data: { text: 'Create Project' } },
        { type: 'form_submit', data: { form_id: 'new-project' } }
    ]);

    console.log('⚡ User [stalled_steve] has disappeared.');
    console.log('⚡ User [vip_vicky] has disappeared at the "Enterprise" page.');

    await logProfiles();

    console.log('⏳ Waiting 15 seconds for Sherpa to trigger Yellow/Nudge logic...');
    await new Promise(r => setTimeout(r, 15000));

    await logProfiles();
    console.log('✅ Simulation Complete. Check server logs for AI email generation & Slack intent.');
}

runSimulation();
