import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

// Groq uses OpenAI-compatible API - just point baseURL at Groq
const client = process.env.GROQ_API_KEY
    ? new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: 'https://api.groq.com/openai/v1'
    })
    : null;

const MODEL = process.env.LLM_MODEL || 'llama-3.3-70b-versatile';

// Rule-based seed check (zero-cost, instant - runs first regardless)
const CONVERSION_SEEDS = [
    'invite team member', 'connect database', 'send invite', 'deploy to production',
    'upload file', 'share document', 'publish', 'add payment', 'connect integration',
    'create project', 'new project', 'setup complete'
];

/**
 * Given a user's event array, determine if they hit an Aha! node.
 * Returns: { isAha: bool, confidence: 0-1, reasoning: string, action: string }
 */
export async function evaluateAhaNode(events) {
    const interactions = events
        .filter(e => e.type === 'click' && e.payload?.text)
        .map(e => e.payload.text.toLowerCase().trim());

    if (interactions.length === 0) {
        return { isAha: false, confidence: 0, action: 'INSUFFICIENT_DATA' };
    }

    // Fast-path: rule-based seed check first
    const seedHit = interactions.find(text =>
        CONVERSION_SEEDS.some(seed => text.includes(seed))
    );
    if (seedHit) {
        return {
            isAha: true,
            confidence: 0.9,
            reasoning: `Matched high-value conversion pattern: "${seedHit}"`,
            action: 'DO_NOT_DISTURB'
        };
    }

    // LLM path via Groq
    if (!client) {
        console.log('[Aha Detect] No GROQ_API_KEY set. Using rule-based fallback only.');
        return { isAha: false, confidence: 0.3, action: 'INJECT_UI_HIGHLIGHT' };
    }

    try {
        const completion = await client.chat.completions.create({
            model: MODEL,
            temperature: 0.1,
            messages: [
                {
                    role: 'system',
                    content: `You are an expert in SaaS product analytics and user activation. 
Analyze user UI interactions and determine if an "Aha! Moment" has been reached.
An Aha! Moment is a key activation event that strongly correlates with trial-to-paid conversion.
Respond ONLY with valid JSON — no explanation, no markdown.`
                },
                {
                    role: 'user',
                    content: `User interactions (in order):
${interactions.map((t, i) => `${i + 1}. "${t}"`).join('\n')}

Has this user reached an Aha! Moment? Respond with this exact JSON shape:
{
  "isAha": true | false,
  "confidence": 0.0 to 1.0,
  "reasoning": "one sentence",
  "action": "DO_NOT_DISTURB" | "INJECT_UI_HIGHLIGHT" | "EMAIL_NUDGE"
}`
                }
            ]
        });

        const text = completion.choices[0].message.content.trim();
        const result = JSON.parse(text);
        console.log(`[Aha Detect] Groq (${MODEL}) evaluated ${interactions.length} interactions → isAha:${result.isAha} (${(result.confidence * 100).toFixed(0)}%)`);
        return result;
    } catch (err) {
        console.error('[Aha Detect] Groq call failed:', err.message);
        return { isAha: false, confidence: 0.3, action: 'INJECT_UI_HIGHLIGHT' };
    }
}
