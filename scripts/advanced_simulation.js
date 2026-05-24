// Using native fetch from Node 22
const INGEST_URL = 'http://127.0.0.1:3000/api/ingest';
const API_KEY = 'lime_dev_key';

const personas = [
    {
        name: 'Stuck Integrator (Dom)',
        email: 'dev_dom@startup.io',
        id: 'dev_dom',
        events: [
            { type: 'navigate', url: 'http://app.com/docs/api' },
            { type: 'click', payload: { text: 'Copy API Key' } },
            { type: 'click', payload: { text: 'View Webhook Logs' } },
            { type: 'navigate', url: 'http://app.com/settings/keys' },
            { type: 'click', payload: { text: 'Debug Connection' } }
        ]
    },
    {
        name: 'Executive Explorer (Clara)',
        email: 'ceo_clara@bigcorp.com',
        id: 'ceo_clara',
        events: [
            { type: 'navigate', url: 'http://app.com/pricing' },
            { type: 'click', payload: { text: 'Enterprise Plan' } },
            { type: 'click', payload: { text: 'Download Security PDF' } },
            { type: 'click', payload: { text: 'Schedule Demo' } }
        ]
    },
    {
        name: 'Silent Churner (Zero)',
        email: 'user_zero@gmail.com',
        id: 'user_zero',
        events: [
            { type: 'navigate', url: 'http://app.com/login' },
            { type: 'navigate', url: 'http://app.com/home' },
            { type: 'click', payload: { text: 'Help' } }
        ]
    },
    {
        name: 'Power User (Paul)',
        email: 'pro_paul@works.com',
        id: 'pro_paul',
        events: [
            { type: 'click', payload: { text: 'Create Project' } },
            { type: 'click', payload: { text: 'Connect Database' } },
            { type: 'click', payload: { text: 'Invite Team Member' } },
            { type: 'click', payload: { text: 'Publish to Production' } }
        ]
    }
];

async function runScenario(persona) {
    console.log(`\n🎭 Running Scenario: ${persona.name}`);
    
    for (const evt of persona.events) {
        const payload = {
            type: evt.type,
            payload: evt.payload || {},
            url: evt.url || 'http://app.com/dashboard',
            timestamp: Date.now(),
            user_context: {
                userId: persona.id,
                email: persona.email,
                apiKey: API_KEY
            }
        };

        try {
            const res = await fetch(INGEST_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY 
                },
                body: JSON.stringify([payload])
            });
            
            if (res.ok) {
                console.log(`  [Event] ${evt.type}: ${evt.payload?.text || evt.url}`);
            } else {
                const text = await res.text();
                console.error(`  [Error] Failed to send event for ${persona.id}: ${res.status} ${text}`);
            }
        } catch (err) {
            console.error(`  [Network Error] ${persona.id}: ${err.message}`);
        }
    }
}

async function main() {
    console.log('🚀 Starting Advanced Value-Proof Simulation...');
    
    for (const p of personas) {
        await runScenario(p);
        await new Promise(r => setTimeout(r, 1000)); // 1s cooldown
    }

    console.log('\n✅ All scenarios injected.');
    console.log('⏳ Waiting 15 seconds for Sherpa to catch these stalling limes...');
    
    setTimeout(async () => {
        console.log('\n--- TIME LIME VALUE REPORT ---');
        // We'll query our new interventions table via the ingest API (need to add the endpoint)
        const res = await fetch('http://localhost:3000/api/interventions');
        const data = await res.json();
        
        if (data.length === 0) {
            console.log('No interventions logged yet. Is the server running?');
        } else {
            console.table(data.map(i => ({
                User: i.user_id,
                Subject: i.subject,
                Body: i.body.substring(0, 50) + '...'
            })));
        }
        process.exit(0);
    }, 15000);
}

main();
