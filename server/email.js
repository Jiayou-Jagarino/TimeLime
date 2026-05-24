import { Resend } from 'resend';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { logIntervention } from './db.js';
dotenv.config();

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

const groq = process.env.GROQ_API_KEY
    ? new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' })
    : null;

const MODEL = process.env.LLM_MODEL || 'llama-3.3-70b-versatile';
const FROM_EMAIL = process.env.FROM_EMAIL || 'onboarding@resend.dev';

/**
 * Use Groq to generate a hyper-contextual reactivation email body
 * based on the exact actions the user left behind.
 */
async function generateEmailBody(profile, events) {
    const recentClicks = events
        .filter(e => e.type === 'click' && e.payload?.text)
        .slice(0, 5)
        .map(e => `"${e.payload.text}"`)
        .join(', ');

    const lastUrl = events[0]?.url || 'your dashboard';

    if (!groq) {
        return {
            subject: "You left something behind — come finish what you started",
            html: `<p>Hey,</p><p>It looks like you got started but haven't finished setting up yet. You were last active on <strong>${lastUrl}</strong>.</p><p>Click below to pick up where you left off — it only takes a minute.</p><a href="${lastUrl}" style="padding:10px 20px;background:#cdff00;color:#000;border-radius:6px;text-decoration:none;font-weight:bold;">Resume Setup →</a>`
        };
    }

    const completion = await groq.chat.completions.create({
        model: MODEL,
        temperature: 0.7,
        messages: [
            {
                role: 'system',
                content: `You are a world-class SaaS growth copywriter. Write short, direct, founder-to-founder reactivation emails. No fluff. No "checking in". Reference the exact user behavior.`
            },
            {
                role: 'user',
                content: `A trial user stalled. Their last actions were: ${recentClicks || 'browsed but didn\'t commit to any action'}.
Their last active page: ${lastUrl}.

Write a 3-sentence reactivation email:
- Line 1: Acknowledge the exact last thing they did (use their real action)
- Line 2: Tell them ONE specific next step to get value
- Line 3: A direct CTA link

Respond with JSON only:
{
  "subject": "email subject line (max 8 words, no fluff)",
  "body": "the 3-line plain text body",
  "cta_text": "button label"
}`
            }
        ]
    });

    try {
        const raw = completion.choices[0].message.content.trim();
        const parsed = JSON.parse(raw);
        return {
            subject: parsed.subject,
            body: parsed.body,
            html: `
<div style="font-family:-apple-system,sans-serif;max-width:520px;margin:0 auto;padding:2rem;color:#111">
  <h2 style="font-size:1.1rem;margin-bottom:1rem">🍋 TimeLime</h2>
  <p style="white-space:pre-line;line-height:1.7">${parsed.body}</p>
  <br/>
  <a href="${lastUrl}" style="display:inline-block;padding:10px 20px;background:#cdff00;color:#000;border-radius:6px;text-decoration:none;font-weight:700">${parsed.cta_text || 'Resume →'}</a>
  <p style="margin-top:2rem;font-size:0.75rem;color:#999">Sent by TimeLime · <a href="#" style="color:#999">Unsubscribe</a></p>
</div>`
        };
    } catch {
        return {
            subject: "You left something unfinished",
            html: `<p>You were last active at ${lastUrl}. Pick up where you left off.</p><a href="${lastUrl}">Resume →</a>`
        };
    }
}

/**
 * Main entry: send a Sherpa rescue email to a stalling user.
 * @param {string} toEmail - recipient email
 * @param {object} profile  - user profile from SQLite
 * @param {Array}  events   - user's recent event history
 */
export async function sendSherpaNudge(toEmail, profile, events) {
    const { subject, body, html } = await generateEmailBody(profile, events);
    
    // Log intervention to DB for value-proof assessment
    logIntervention(profile.id, 'EMAIL_NUDGE', subject, body || 'HTML email content');

    if (!resend) {
        console.log(`[Email] No RESEND_API_KEY — would have emailed ${toEmail} with subject: "${subject}"`);
        return { ok: false, reason: 'no_resend_key' };
    }

    const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: toEmail,
        subject,
        html
    });

    if (error) {
        console.error(`[Email] Resend error for ${toEmail}:`, error.message);
        return { ok: false, error };
    }

    console.log(`[Email] ✅ Sherpa nudge sent to ${toEmail} — "${subject}" (ID: ${data.id})`);
    return { ok: true, id: data.id, subject };
}
