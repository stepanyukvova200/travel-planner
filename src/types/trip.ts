export type VoteDecision = 'yes' | 'no'

export type TripParticipant = {
  id: string
  name: string
  email: string
  color: string
  joinedAt: string
  isOwner?: boolean
}

export type TripPointStatus = 'pending' | 'approved' | 'rejected'

export type TripPoint = {
  id: string
  label: string
  lat: number
  lng: number
  description?: string
  proposerId: string
  createdAt: string
  status: TripPointStatus
  votes: Record<string, VoteDecision>
}

export type ActivityType =
  | 'trip_created'
  | 'participant_joined'
  | 'point_added'
  | 'vote_registered'
  | 'status_changed'

export type ActivityEntry = {
  id: string
  tripId: string
  type: ActivityType
  message: string
  timestamp: string
  actorId?: string
  payload?: Record<string, unknown>
}

export type Trip = {
  id: string
  name: string
  description: string
  origin: string
  destination: string
  startDate: string
  endDate: string
  participants: TripParticipant[]
  points: TripPoint[]
  activity: ActivityEntry[]
  shareCode: string
  createdAt: string
  updatedAt: string
}

export type CreateTripPayload = {
  name: string
  description: string
  origin: string
  destination: string
  startDate: string
  endDate: string
  participants: Array<Pick<TripParticipant, 'name' | 'email'>>
}

export type TripInsight = {
  totalTrips: number
  totalParticipants: number
  totalPoints: number
  pendingVotes: number
  upcomingTrips: number
}

export type GeocodeSuggestion = {
  id: string
  name: string
  lat: number
  lng: number
  address?: string
}

