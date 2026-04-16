import type {
  AIProvider, DevotionalRequest, DevotionalResult,
  MessageSuggestionRequest, MessageSuggestionResult,
  RoutineRequest, RoutineResult
} from './types'
import {
  SYSTEM_PROMPT, routinePrompt, devotionalPrompt, messageSuggestionPrompt
} from './prompts'

interface OllamaChatResponse { message?: { content?: string }; response?: string }

async function chat(prompt: string, opts?: { json?: boolean }): Promise<string> {
  const base = import.meta.env.VITE_AI_BASE_URL ?? 'http://localhost:11434'
  const model = import.meta.env.VITE_AI_MODEL ?? 'llama3.1:8b-instruct'

  const body = {
    model,
    stream: false,
    format: opts?.json ? 'json' : undefined,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ]
  }

  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`IA local: ${res.status} ${res.statusText}`)
  const data = (await res.json()) as OllamaChatResponse
  return data.message?.content ?? data.response ?? ''
}

function parseJSON<T>(raw: string): T {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim()
  try { return JSON.parse(cleaned) as T } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('Respuesta de IA no es JSON válido')
    return JSON.parse(match[0]) as T
  }
}

export const localProvider: AIProvider = {
  async generateRoutine(req: RoutineRequest): Promise<RoutineResult> {
    const raw = await chat(routinePrompt(req), { json: true })
    return parseJSON<RoutineResult>(raw)
  },
  async generateDevotional(req: DevotionalRequest): Promise<DevotionalResult> {
    const raw = await chat(devotionalPrompt(req), { json: true })
    return parseJSON<DevotionalResult>(raw)
  },
  async generateMessageSuggestion(req: MessageSuggestionRequest): Promise<MessageSuggestionResult> {
    const raw = await chat(messageSuggestionPrompt(req), { json: true })
    return parseJSON<MessageSuggestionResult>(raw)
  }
}
