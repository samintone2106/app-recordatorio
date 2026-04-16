import { create } from 'zustand'
import type { Relationship, UserProfile } from '@/types/database'

export interface ActiveRelationship {
  relationship: Relationship
  other: UserProfile
}

interface RelationshipState {
  active: ActiveRelationship | null
  list: ActiveRelationship[]
  setActive: (r: ActiveRelationship | null) => void
  setList: (rs: ActiveRelationship[]) => void
  clearActive: () => void
}

export const useRelationshipStore = create<RelationshipState>((set) => ({
  active: null,
  list: [],
  setActive: (r) => set({ active: r }),
  setList: (rs) => set({ list: rs }),
  clearActive: () => set({ active: null })
}))
