export type RelationshipType = 'friend' | 'purpose_friend' | 'dating' | 'marriage'
export type RelationshipStatus = 'active' | 'blocked' | 'ended'
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled'
export type RoutineLevel = 'beginner' | 'intermediate' | 'advanced'
export type RoutineLocation = 'home' | 'gym' | 'outdoor'
export type RoutineKind = 'individual' | 'shared'
export type ReminderType = 'alarm' | 'habit' | 'prayer' | 'devotional' | 'relationship' | 'custom'
export type ReminderRepeat = 'none' | 'daily' | 'weekly' | 'weekdays' | 'weekends' | 'monthly'

export interface UserProfile {
  id: string
  email: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  timezone: string
  theme: 'dark' | 'light' | 'system'
  created_at: string
  updated_at: string
}

export interface Relationship {
  id: string
  user_1_id: string
  user_2_id: string
  type: RelationshipType
  status: RelationshipStatus
  created_at: string
}

export interface RelationshipSettings {
  relationship_id: string
  share_routines: boolean
  share_devotionals: boolean
  share_progress: boolean
  shared_reminders: boolean
  updated_at: string
}

export interface RelationshipRequest {
  id: string
  from_user_id: string
  to_user_id: string
  proposed_type: RelationshipType
  message: string | null
  status: RequestStatus
  created_at: string
  responded_at: string | null
}

export interface Message {
  id: string
  relationship_id: string
  sender_id: string
  content: string
  read_at: string | null
  created_at: string
}

export interface Exercise {
  name: string
  sets?: number
  reps?: string | number
  duration_seconds?: number
  rest_seconds?: number
  notes?: string
}

export interface Routine {
  id: string
  user_id: string
  relationship_id: string | null
  title: string
  type: RoutineKind
  level: RoutineLevel
  duration_minutes: number
  location: RoutineLocation
  ai_generated: boolean
  exercises: Exercise[]
  created_at: string
}

export interface RoutineLog {
  id: string
  routine_id: string
  user_id: string
  completed: boolean
  notes: string | null
  date: string
  created_at: string
}

export interface Devotional {
  id: string
  user_id: string
  relationship_id: string | null
  title: string
  verse_reference: string
  verse_text: string | null
  content: string
  reflection: string | null
  action: string | null
  ai_generated: boolean
  created_at: string
}

export interface DevotionalLog {
  id: string
  devotional_id: string
  user_id: string
  completed: boolean
  reflection_notes: string | null
  completed_at: string | null
}

export interface Reminder {
  id: string
  user_id: string
  relationship_id: string | null
  title: string
  description: string | null
  time: string
  repeat: ReminderRepeat
  type: ReminderType
  active: boolean
  next_trigger: string | null
  created_at: string
}

export interface Achievement {
  id: string
  user_id: string
  type: string
  title: string
  description: string | null
  progress: number
  target: number
  unlocked: boolean
  unlocked_at: string | null
  created_at: string
}

export interface Streak {
  user_id: string
  current_streak: number
  longest_streak: number
  last_activity_date: string | null
  updated_at: string
}

export interface BibleBook {
  id: number
  name: string
  abbreviation: string
  testament: 'OT' | 'NT'
  chapters: number
}

export interface BibleVerse {
  id: number
  book_id: number
  chapter: number
  verse: number
  text: string
  version: string
}
