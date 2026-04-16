import type {
  AIProvider, DevotionalRequest, DevotionalResult,
  MessageSuggestionRequest, MessageSuggestionResult,
  RoutineRequest, RoutineResult
} from './types'
import {
  SYSTEM_PROMPT, routinePrompt, devotionalPrompt, messageSuggestionPrompt
} from './prompts'

// Provider para Groq — gratis, muy rápido, compatible con formato OpenAI.
// Requiere en .env:
//   VITE_AI_PROVIDER=groq
//   VITE_GROQ_API_KEY=gsk_...
//   VITE_GROQ_MODEL=llama-3.3-70b-versatile   (opcional)
//
// ⚠️ La API key queda expuesta en el bundle del cliente — ok para dev/pruebas.
// En producción: usar una Edge Function de Supabase como proxy.

interface GroqChoice { message?: { content?: string } }
interface GroqResponse { choices?: GroqChoice[]; error?: { message?: string } }

async function chat(prompt: string): Promise<string> {
  const key = import.meta.env.VITE_GROQ_API_KEY
  if (!key) throw new Error('Falta VITE_GROQ_API_KEY en .env')
  const model = import.meta.env.VITE_GROQ_MODEL ?? 'llama-3.3-70b-versatile'

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ]
    })
  })

  const data = (await res.json()) as GroqResponse
  if (!res.ok) {
    throw new Error(`Groq ${res.status}: ${data.error?.message ?? res.statusText}`)
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('Groq: respuesta vacía')
  return content
}

function parseJSON<T>(raw: string): T {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim()
  try { return JSON.parse(cleaned) as T } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (!match) throw new Error('Respuesta de IA no es JSON válido')
    return JSON.parse(match[0]) as T
  }
}

export const groqProvider: AIProvider = {
  async generateRoutine(req: RoutineRequest): Promise<RoutineResult> {
    return parseJSON<RoutineResult>(await chat(routinePrompt(req)))
  },
  async generateDevotional(req: DevotionalRequest): Promise<DevotionalResult> {
    return parseJSON<DevotionalResult>(await chat(devotionalPrompt(req)))
  },
  async generateMessageSuggestion(req: MessageSuggestionRequest): Promise<MessageSuggestionResult> {
    return parseJSON<MessageSuggestionResult>(await chat(messageSuggestionPrompt(req)))
  }
}
