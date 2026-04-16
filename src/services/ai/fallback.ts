import type {
  AIProvider, DevotionalRequest, DevotionalResult, MessageSuggestionRequest,
  MessageSuggestionResult, RoutineRequest, RoutineResult
} from './types'

// Proveedor offline — rápido, determinista pero con variedad.
// Se usa cuando la IA local no está disponible o como default en desarrollo.

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

// Pequeña latencia simulada para que la UI tenga tiempo de mostrar spinner.
const fakeDelay = (ms = 250) => new Promise(r => setTimeout(r, ms))

const DEVOTIONALS: readonly DevotionalResult[] = [
  {
    title: 'El descanso del alma',
    verse_reference: 'Mateo 11:28',
    verse_text: 'Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.',
    content: 'Jesús invita al cansado a acercarse. No pide resultados, pide presencia. En medio del ruido diario, esa invitación sigue abierta: traer la carga tal como está.',
    reflection: '¿Qué carga estás intentando llevar en soledad hoy?',
    action: 'Dedica 5 minutos en silencio para orar entregando una preocupación concreta.'
  },
  {
    title: 'Luz en el camino',
    verse_reference: 'Salmo 119:105',
    verse_text: 'Lámpara es a mis pies tu palabra, y lumbrera a mi camino.',
    content: 'Cuando no ves todo el camino, basta con la luz del siguiente paso. La Palabra no siempre responde al "¿qué pasará?", pero sí al "¿qué hago ahora?".',
    reflection: '¿Qué siguiente paso pequeño puedes dar hoy con lo que ya sabes?',
    action: 'Escribe un paso concreto que puedas dar en las próximas 24 horas.'
  },
  {
    title: 'No temas',
    verse_reference: 'Isaías 41:10',
    verse_text: 'No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo.',
    content: 'El miedo promete control pero roba paz. Dios no promete ausencia de problemas, promete Su presencia en medio de ellos.',
    reflection: '¿Dónde se ha instalado el miedo últimamente en tu vida?',
    action: 'Identifica un miedo concreto y entrégalo en oración por nombre.'
  },
  {
    title: 'Amor que persevera',
    verse_reference: '1 Corintios 13:4-7',
    verse_text: 'El amor es sufrido, es benigno; el amor no tiene envidia, no es jactancioso, no se envanece.',
    content: 'El amor real no es un sentimiento fugaz: es una elección diaria de paciencia, perdón y presencia. Se mide en los detalles pequeños, no en los grandes gestos.',
    reflection: '¿Cómo puedes practicar paciencia hoy con alguien cercano?',
    action: 'Envía un mensaje de gratitud a alguien importante para ti.'
  },
  {
    title: 'Gracia suficiente',
    verse_reference: '2 Corintios 12:9',
    verse_text: 'Bástate mi gracia; porque mi poder se perfecciona en la debilidad.',
    content: 'No tienes que llegar fuerte. La gracia de Dios cabe exactamente donde tú no llegas. Tus debilidades no son un obstáculo para Dios; son el lugar donde Él obra mejor.',
    reflection: '¿Qué debilidad has estado escondiendo que podrías entregar a Él?',
    action: 'Pide hoy a Dios por un área específica donde necesitas su fuerza.'
  },
  {
    title: 'Sed luz',
    verse_reference: 'Mateo 5:16',
    verse_text: 'Así alumbre vuestra luz delante de los hombres, para que vean vuestras buenas obras.',
    content: 'No se trata de impresionar, sino de iluminar. Pequeños actos de bondad en tu entorno tienen más impacto del que imaginas.',
    reflection: '¿A quién puedes servir hoy sin esperar nada a cambio?',
    action: 'Haz un acto de servicio pequeño y anónimo durante el día.'
  }
]

const HOME_EXERCISES: readonly { name: string; sets: number; reps: string; rest_seconds: number }[] = [
  { name: 'Flexiones', sets: 4, reps: '10-15', rest_seconds: 45 },
  { name: 'Sentadillas con peso corporal', sets: 4, reps: '15-20', rest_seconds: 45 },
  { name: 'Plancha', sets: 3, reps: '40s', rest_seconds: 30 },
  { name: 'Zancadas alternas', sets: 3, reps: '12 c/pierna', rest_seconds: 45 },
  { name: 'Puente de glúteos', sets: 3, reps: '15-20', rest_seconds: 30 },
  { name: 'Mountain climbers', sets: 3, reps: '40s', rest_seconds: 30 },
  { name: 'Burpees', sets: 3, reps: '8-12', rest_seconds: 60 },
  { name: 'Fondos en silla', sets: 3, reps: '10-15', rest_seconds: 45 }
]

const GYM_EXERCISES: readonly { name: string; sets: number; reps: string; rest_seconds: number }[] = [
  { name: 'Press de banca', sets: 4, reps: '8-10', rest_seconds: 90 },
  { name: 'Remo con barra', sets: 4, reps: '8-10', rest_seconds: 90 },
  { name: 'Sentadilla con barra', sets: 4, reps: '8-10', rest_seconds: 120 },
  { name: 'Peso muerto', sets: 4, reps: '6-8', rest_seconds: 120 },
  { name: 'Press militar', sets: 3, reps: '8-10', rest_seconds: 75 },
  { name: 'Dominadas', sets: 4, reps: 'max', rest_seconds: 90 },
  { name: 'Curl con barra', sets: 3, reps: '10-12', rest_seconds: 60 },
  { name: 'Extensión de tríceps', sets: 3, reps: '10-12', rest_seconds: 60 }
]

function shuffle<T>(arr: readonly T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

const MOTIVATIONAL_SUMMARIES = [
  'Entrena con intención: cada repetición cuenta.',
  'Constancia sobre intensidad: hoy importa más que perfecto.',
  'Tu cuerpo rinde lo que tu mente decide sostener.',
  'Pequeños progresos diarios suman resultados enormes.'
]

export const fallbackProvider: AIProvider = {
  async generateRoutine(req: RoutineRequest): Promise<RoutineResult> {
    await fakeDelay()
    const pool = req.location === 'gym' ? GYM_EXERCISES : HOME_EXERCISES
    const count = req.duration_minutes >= 45 ? 5 : req.duration_minutes >= 30 ? 4 : 3
    const exercises = shuffle(pool).slice(0, count)
    return {
      title: `Rutina ${req.level} · ${req.duration_minutes} min`,
      summary: pick(MOTIVATIONAL_SUMMARIES),
      warmup: [{ name: 'Movilidad articular', duration_seconds: 180, notes: 'suave y progresivo' }],
      exercises,
      cooldown: [{ name: 'Estiramiento global', duration_seconds: 240 }]
    }
  },

  async generateDevotional(_req: DevotionalRequest): Promise<DevotionalResult> {
    await fakeDelay()
    return pick(DEVOTIONALS)
  },

  async generateMessageSuggestion(req: MessageSuggestionRequest): Promise<MessageSuggestionResult> {
    await fakeDelay(180)
    const name = req.other_name ?? ''
    const base = [
      `Hola ${name}, solo quería recordarte que pienso en ti hoy.`,
      `${name}, gracias por ser parte de mi vida — significa más de lo que crees.`,
      `Oré por ti esta mañana${name ? `, ${name}` : ''}. Dios está contigo.`,
      `¿Cómo va tu día, ${name}? Mándame una señal de vida cuando puedas.`,
      `${name}, espero que hoy encuentres un momento de paz en medio de todo.`,
      `Me acordé de ti y quise decírtelo. Un abrazo grande.`
    ]
    return { suggestions: shuffle(base).slice(0, 3) }
  }
}
