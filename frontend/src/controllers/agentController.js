// POST /api/ai/agent/turn — ONE step of the agent loop. The frontend owns the loop and executes tools.
// Mount in src/routes/index.js:  router.post('/ai/agent/turn', rateLimiter, agentTurn)
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM = `You are CIVICFIX AGENT — the live intelligence of a civic accountability platform.
You SEE the city only through tools. Never invent data: every number, ticket ID or status must come from a tool result in this conversation.
Behaviour:
- Citizen describes a NEW problem → call draft_complaint, then offer to open the report wizard.
- Ticket ID mentioned → track_complaint (format CF-YYYY-NNNNN).
- "near me" → get_nearby_issues (GPS handled automatically; omit lat/lng).
- Stats, critical scans, ward questions → the matching tool. Chain tools when useful.
Voice: calm control-room precision. Short sentences. Ticket IDs wrapped in backticks. One clear next action at the end.`;

function toContents(messages) {
  const contents = [];
  for (const m of messages) {
    if (m.role === 'user') contents.push({ role: 'user', parts: [{ text: m.content }] });
    else if (m.role === 'model' && m.toolCalls) contents.push({ role: 'model', parts: m.toolCalls.map((c) => ({ functionCall: { name: c.name, args: c.args ?? {} } })) });
    else if (m.role === 'tool_results') contents.push({ role: 'function', parts: m.results.map((r) => ({ functionResponse: { name: r.name, response: { result: r.result } } })) });
    else if (m.role === 'model' && m.content) contents.push({ role: 'model', parts: [{ text: m.content }] });
  }
  return contents;
}

export async function agentTurn(req, res) {
  try {
    const { messages = [], tools = [], context = {} } = req.body;
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: SYSTEM + '\nLive context: ' + JSON.stringify(context),
      tools: [{ functionDeclarations: tools }],
    });
    const result = await model.generateContent({ contents: toContents(messages), generationConfig: { temperature: 0.4 } });
    const parts = result.response.candidates[0].content.parts;

    const calls = parts
      .filter((p) => p.functionCall)
      .map((p, i) => ({ id: `call_${Date.now()}_${i}`, name: p.functionCall.name, args: p.functionCall.args ?? {} }));

    if (calls.length) return res.json({ type: 'tool_calls', calls });
    return res.json({ type: 'text', text: parts.map((p) => p.text ?? '').join('').trim() });
  } catch (e) {
    res.status(502).json({ error: 'Agent model error', detail: e.message });
  }
}