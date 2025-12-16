import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type CollaborationStore = {
  activeTripId: string | null
  activeParticipantId: string | null
  setActiveTrip: (tripId: string | null) => void
  setActiveParticipant: (participantId: string | null) => void
}

export const useCollaborationStore = create<CollaborationStore>()(
  persist(
    (set) => ({
      activeTripId: null,
      activeParticipantId: null,
      setActiveTrip: (tripId) => set({ activeTripId: tripId }),
      setActiveParticipant: (participantId) => set({ activeParticipantId: participantId }),
    }),
    {
      name: 'collaboration-preferences',
    },
  ),
)

