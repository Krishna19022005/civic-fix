import { api } from '../services/api';
import { toolDeclarations, executeTool, AGENT_TOOLS } from './tools';

const MAX_STEPS = 6;
const ABORTS = ['AbortError', 'CanceledError', 'Cancel'];

// Chat history → compact transcript of user/assistant text turns (traces excluded).
export function toHistory(messages) {
  return messages
    .filter((m) => m.text && !m.streaming && !m.error)
    .map((m) => (m.role === 'user' ? { role: 'user', content: m.text } : { role: 'model', content: m.text }));
}

/**
 * Async generator of agent events. Each turn:
 *   1. POST the transcript + tool declarations to the backend (Gemini decides)
 *   2. If the model requests tools → execute them HERE against live endpoints
 *   3. Feed results back → model observes and decides again
 *   4. Repeat until the model produces grounded final text
 * Yields: thinking | tool_call | tool_result | ui_action | final | error
 */
export async function* runAgent({ message, history, clientCtx, agentContext = {}, signal }) {
  const transcript = [...history, { role: 'user', content: message }];

  for (let step = 0; step < MAX_STEPS; step++) {
    yield { type: 'thinking', step };

    let turn;
    try {
      const { data } = await api.post('/ai/agent/turn', {
        messages: transcript,
        tools: toolDeclarations(),
        context: agentContext,
      }, { signal });
      turn = data;
    } catch (err) {
      if (ABORTS.includes(err?.name)) return;
      yield { type: 'error', message: 'Agent core unreachable — start the backend (cd backend && npm run dev) and try again.' };
      return;
    }

    if (turn.type === 'tool_calls' && turn.calls?.length) {
      transcript.push({ role: 'model', toolCalls: turn.calls });
      const results = [];

      for (const call of turn.calls) {
        yield { type: 'tool_call', id: call.id, name: call.name, args: call.args };
        const result = await executeTool(call, clientCtx);
        yield {
          type: 'tool_result', id: call.id, name: call.name,
          ok: result.ok, live: result.live, data: result.data, error: result.error,
        };
        results.push({ id: call.id, name: call.name, result: result.ok ? (result.data ?? {}) : { error: result.error } });

        const tool = AGENT_TOOLS.find((t) => t.name === call.name);
        if (tool?.ui && result.ok) yield { type: 'ui_action', action: tool.ui, payload: result.data };
      }

      transcript.push({ role: 'tool_results', results });
      continue; // model observes the results and decides the next move
    }

    yield { type: 'final', text: (turn.text ?? '').trim() };
    return;
  }

  yield { type: 'final', text: 'I reached my reasoning limit for this request — try a more specific question.' };
}