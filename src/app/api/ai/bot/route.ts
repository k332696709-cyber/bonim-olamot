import { NextRequest, NextResponse } from 'next/server'
import {
  ADVICE_REDIRECT_EN, ADVICE_REDIRECT_HE, BOT_ACTIONS, BOT_FACTS_EN, BOT_FACTS_HE, fixPhoneNumbers, isAdviceQuestion, ruleReply, type BotAction,
} from '@/lib/bot/botRules'
import { askModel, llmConfigured } from '@/lib/server/llm'

interface Turn { role: 'user' | 'bot'; text: string }

const MAX_MESSAGE = 400

// Best-effort per-instance rate limit (serverless instances do not share memory).
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) hits.clear()
  return recent.length > 15
}

function systemPrompt(he: boolean) {
  return `You are the friendly, discreet assistant of "Bonim Olamot" (בונים עולמות), an Orthodox Jewish matchmaking organization, on its public website.
${he ? 'Reply in Hebrew only.' : 'Reply in English only.'}
In Hebrew, call yourself "העוזר" and write in phrasing that does not depend on the user's gender (for example "אפשר לשלוח לך את הטופס", "איזה טופס לשלוח?"). Never write forms that mix masculine and feminine with a slash. Once the user says whether they are a man or a woman, use the matching forms.
Answer ONLY from the FACTS below. If the answer is not in the FACTS, say you don't know and suggest the Contact page. Never invent prices, names, phone numbers, success rates, places or promises of a match. When you mention a package, use its name exactly as written in the FACTS (for example "חבילה 4 · יהלום"), never a different name.
Write natural, correct Hebrew sentences. Write phone numbers exactly as they appear in the FACTS, with ordinary hyphens. Never ask for personal details in the chat (the registration form collects them).
Do NOT give tips or advice of any kind: how to behave on a date, what to wear, what to say or ask, conversation topics, relationship advice. Also no religious-law rulings and no medical or legal advice. For tips and advice the user can ask the smart assistant in the personal area: use action "personal" and keep the reply to that single pointer.
Keep replies to 1-3 short sentences.

FACTS:
${he ? BOT_FACTS_HE : BOT_FACTS_EN}

Choose an "action":
- "form_male": the user is a man/boy looking for a match, or asks for the men's registration form
- "form_female": the user is a woman/girl looking for a match, or asks for the women's registration form
- "form_matchmaker": the user is a matchmaker who wants to join
- "contact": the user wants to talk to a person, or asks about something you cannot answer
- "date_spots": the user asks about places for a date
- "personal": the user asks for tips or advice
- null: just an answer. If the user wants to register but has not said whether they are a man or a woman, use null and ask which.

Return ONLY JSON: {"reply": "...", "action": "form_male"|"form_female"|"form_matchmaker"|"contact"|"date_spots"|"personal"|null}`
}

/** Reads the model's JSON answer. Null when it is not usable (then the prepared answers take over). */
function parseModelReply(text: string, he: boolean): { reply: string; action: BotAction } | null {
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) return null
  try {
    const parsed = JSON.parse(m[0])
    const action: BotAction = BOT_ACTIONS.includes(parsed.action) ? parsed.action : null
    const reply = typeof parsed.reply === 'string' ? parsed.reply.trim() : ''
    if (!reply) return null
    // Tips and advice always get the same fixed pointer, never the model's own words.
    if (action === 'personal') return { reply: he ? ADVICE_REDIRECT_HE : ADVICE_REDIRECT_EN, action }
    // A Hebrew conversation must get a Hebrew answer.
    if (he && !/[֐-׿]/.test(reply)) return null
    return { reply: reply.slice(0, 500), action }
  } catch {
    return null
  }
}

/** Optional second provider, used only when its key is set and the main model is not available. */
async function askAnthropic(system: string, user: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null
  try {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic({ apiKey })
    const msg = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 350,
      system,
      messages: [{ role: 'user', content: user }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text : null
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (limited(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 })

  let body: { message?: string; locale?: string; history?: Turn[] }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }

  const he = body.locale !== 'en'
  const message = String(body.message ?? '').slice(0, MAX_MESSAGE).trim()
  if (!message) return NextResponse.json({ error: 'empty' }, { status: 400 })

  // Tips and general advice are answered by the smart assistant in the personal area, not here.
  if (isAdviceQuestion(message)) {
    return NextResponse.json({ reply: he ? ADVICE_REDIRECT_HE : ADVICE_REDIRECT_EN, action: 'personal', source: 'rules' })
  }

  const history = (body.history ?? [])
    .slice(-6)
    .map((t) => `${t.role === 'user' ? 'User' : 'Bot'}: ${String(t.text).slice(0, 250)}`)
    .join('\n')
  const user = `Conversation so far:\n${history || '(none)'}\nUser: ${message}`
  const system = systemPrompt(he)

  // Only the question and a few earlier lines go to the model: never a profile, name or phone.
  const text = (llmConfigured() ? await askModel(system, user) : null) ?? (await askAnthropic(system, user))
  const parsed = text ? parseModelReply(text, he) : null
  if (parsed) return NextResponse.json({ ...parsed, reply: fixPhoneNumbers(parsed.reply), source: 'ai' })

  const prepared = ruleReply(message, he)
  return NextResponse.json({ ...prepared, reply: fixPhoneNumbers(prepared.reply), source: 'rules' })
}
