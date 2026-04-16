import type { Exercise, RoutineLevel, RoutineLocation } from '@/types/database'

export interface RoutineRequest {
  level: RoutineLevel
  duration_minutes: number
  location: RoutineLocation
  focus?: string
  username?: string
}

export interface RoutineResult {
  title: string
  exercises: Exercise[]
  warmup?: Exercise[]
  cooldown?: Exercise[]
  summary?: string
}

export interface DevotionalRequest {
  theme?: string
  mood?: string
  username?: string
  verse_preference?: string
}

export interface DevotionalResult {
  title: string
  verse_reference: string
  verse_text: string
  content: string
  reflection: string
  action: string
}

export interface MessageSuggestionRequest {
  relationship_type: 'friend' | 'purpose_friend' | 'dating' | 'marriage'
  context?: string
  tone?: 'cariñoso' | 'motivador' | 'espiritual' | 'cotidiano'
  other_name?: string
}

export interface MessageSuggestionResult {
  suggestions: string[]
}

export interface AIProvider {
  generateRoutine(req: RoutineRequest): Promise<RoutineResult>
  generateDevotional(req: DevotionalRequest): Promise<DevotionalResult>
  generateMessageSuggestion(req: MessageSuggestionRequest): Promise<MessageSuggestionResult>
}
