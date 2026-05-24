const http = require('http');

const INGEST_URL = 'http://127.0.0.1:3000/api/ingest';
const INTERVENTIONS_URL = 'http://127.0.0.1:3000/api/interventions';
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
    }
];

function post(url, data) {
    return new Promise((resolve, reject) => {
        const u = new URL(url);
        const options = {
            hostname: u.hostname,
            port: u.port,
            path: u.pathname,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            }
        };
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ ok: res.statusCode < 400, status: res.statusCode, body }));
        });
        req.on('error', reject);
        req.write(JSON.stringify(data));
        req.end();
    });
}

function get(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        }).on('error', reject);
    });
}

async function run() {
    console.log('🚀 Starting Advanced Value-Proof Simulation (Robust Version)...');
    
    for (const p of personas) {
        console.log(`\n🎭 Persona: ${p.name}`);
        for (const evt of p.events) {
            const payload = {
                type: evt.type,
                payload: evt.payload || {},
                url: evt.url || 'http://app.com/dashboard',
                timestamp: Date.now(),
                user_context: { userId: p.id, email: p.email, apiKey: API_KEY }
            };
            const res = await post(INGEST_URL, [payload]);
            if (res.ok) console.log(`  [Event] ${evt.type}: ${evt.payload?.text || evt.url}`);
            else console.log(`  [Error] ${res.status}: ${res.body}`);
        }
        await new Promise(r => setTimeout(r, 500));
    }

    console.log('\n✅ All seeds planted. Waiting 15s for Sherpa to generate interventions...');
    
    setTimeout(async () => {
        console.log('\n' + '='.repeat(60));
        console.log('            TIME LIME VALUE REPORT (Live AI)');
        console.log('='.repeat(60));
        
        try {
            const data = await get(INTERVENTIONS_URL);
            if (data.length === 0) {
                console.log('No interventions logged. Try running again.');
            } else {
                console.log(data.map(i => ({
                    User: i.user_id,
                    Subject: i.subject,
                    Message: i.body.substring(0, 100).replace(/\n/g, ' ') + '...'
                })));
            }
        } catch (e) {
            console.error('Failed to get report:', e.message);
        }
        process.exit(0);
    }, 15000);
}

run();
