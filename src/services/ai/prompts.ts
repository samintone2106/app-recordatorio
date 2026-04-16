import type {
  RoutineRequest, DevotionalRequest, MessageSuggestionRequest
} from './types'

export const SYSTEM_PROMPT = `Eres un asistente personal integrado en Vinculo, una app que acompaña a personas en hábitos, rutinas físicas, devocionales cristianos y relaciones humanas.
Responde siempre en español, con lenguaje cercano, cálido, claro y motivador. Cuando se pida formato JSON, responde EXCLUSIVAMENTE con JSON válido, sin texto adicional, sin markdown y sin comentarios.`

export function routinePrompt(r: RoutineRequest): string {
  return `Genera una rutina de ejercicio personalizada.

Parámetros:
- Nivel: ${r.level}
- Tiempo disponible: ${r.duration_minutes} minutos
- Ubicación: ${r.location}
- Enfoque: ${r.focus ?? 'cuerpo completo'}
- Usuario: ${r.username ?? 'usuario'}

Devuelve JSON con esta forma exacta:
{
  "title": "string",
  "summary": "string — 1 frase motivadora",
  "warmup":   [{"name":"string","duration_seconds":number,"notes":"string"}],
  "exercises":[{"name":"string","sets":number,"reps":"string","rest_seconds":number,"notes":"string"}],
  "cooldown": [{"name":"string","duration_seconds":number,"notes":"string"}]
}

Reglas:
- La suma aproximada (calentamiento + ejercicios + enfriamiento) debe caber en el tiempo.
- Adapta el equipo a la ubicación (home = peso corporal/banda, gym = máquinas/mancuernas).
- Progresión coherente con el nivel.`
}

export function devotionalPrompt(d: DevotionalRequest): string {
  return `Genera un devocional cristiano basado en la Biblia.

Contexto:
- Tema / estado: ${d.theme ?? 'crecimiento personal'}
- Estado de ánimo: ${d.mood ?? 'sin especificar'}
- Versículo sugerido: ${d.verse_preference ?? 'elige uno coherente'}
- Usuario: ${d.username ?? 'usuario'}

Devuelve JSON con esta forma exacta:
{
  "title": "string — breve y evocador",
  "verse_reference": "string — libro capítulo:versículo (RVR1960 o NVI)",
  "verse_text": "string — cita textual del versículo",
  "content": "string — explicación clara y accesible (2-3 párrafos)",
  "reflection": "string — reflexión personal que invite a la introspección",
  "action": "string — acción práctica concreta para hoy"
}

Reglas:
- Lenguaje cercano, motivador, no predicante.
- Teológicamente fiel, sin inventar citas.
- Evita jerga eclesial cerrada.`
}

export function messageSuggestionPrompt(m: MessageSuggestionRequest): string {
  const typeMap = {
    friend: 'amistad',
    purpose_friend: 'amistad con propósito (crecimiento espiritual mutuo)',
    dating: 'noviazgo',
    marriage: 'matrimonio'
  } as const
  return `Sugiere 3 mensajes breves para enviar a la otra persona.

Contexto:
- Tipo de relación: ${typeMap[m.relationship_type]}
- Tono: ${m.tone ?? 'cariñoso'}
- Nombre de la otra persona: ${m.other_name ?? '(sin nombre)'}
- Situación / contexto: ${m.context ?? 'mensaje espontáneo'}

Devuelve JSON:
{ "suggestions": ["string","string","string"] }

Reglas:
- Cada mensaje entre 1 y 2 frases.
- Auténticos, no cursis ni genéricos.
- Si es noviazgo/matrimonio, incluye al menos uno espiritual si el tono lo permite.`
}
