import type {
  AIProvider, DevotionalRequest, DevotionalResult,
  MessageSuggestionRequest, MessageSuggestionResult,
  RoutineRequest, RoutineResult
} from './types'
import { localProvider } from './local'
import { groqProvider } from './groq'
import { fallbackProvider } from './fallback'

// Capa abstracta — elige el proveedor con VITE_AI_PROVIDER:
//   'groq'     → Groq (gratis, recomendado).  Requiere VITE_GROQ_API_KEY.
//   'local'    → Ollama/LLM local.            Requiere Ollama corriendo.
//   'fallback' → Plantillas offline.          (default)
const envProvider = (import.meta.env.VITE_AI_PROVIDER ?? '').toLowerCase()
const selected: AIProvider =
  envProvider === 'groq'     ? groqProvider :
  envProvider === 'local'    ? localProvider :
  fallbackProvider

let provider: AIProvider = selected
export function setAIProvider(p: AIProvider) { provider = p }

async function withFallback<T>(fn: (p: AIProvider) => Promise<T>): Promise<T> {
  try { return await fn(provider) }
  catch (err) {
    console.warn('[ai] proveedor primario falló, usando fallback:', err)
    return fn(fallbackProvider)
  }
}

export const ai = {
  generateRoutine: (req: RoutineRequest): Promise<RoutineResult> =>
    withFallback(p => p.generateRoutine(req)),
  generateDevotional: (req: DevotionalRequest): Promise<DevotionalResult> =>
    withFallback(p => p.generateDevotional(req)),
  generateMessageSuggestion: (req: MessageSuggestionRequest): Promise<MessageSuggestionResult> =>
    withFallback(p => p.generateMessageSuggestion(req))
}

export type { AIProvider } from './types'
