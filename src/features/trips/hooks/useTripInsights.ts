import { useMemo } from 'react'

import { useTripStore } from '@/store/tripStore'
import type { TripInsight } from '@/types/trip'

export const useTripInsights = (): TripInsight => {
  const tripsMap = useTripStore((state) => state.trips)

  return useMemo(() => {
    const trips = Object.values(tripsMap)
    const totalTrips = trips.length
    const totalParticipants = trips.reduce((sum, trip) => sum + trip.participants.length, 0)
    const totalPoints = trips.reduce((sum, trip) => sum + trip.points.length, 0)
    const pendingVotes = trips.reduce(
      (sum, trip) => sum + trip.points.filter((point) => point.status === 'pending').length,
      0,
    )
    const today = new Date().toISOString().slice(0, 10)
    const upcomingTrips = trips.filter((trip) => trip.startDate >= today).length

    return {
      totalTrips,
      totalParticipants,
      totalPoints,
      pendingVotes,
      upcomingTrips,
    }
  }, [tripsMap])
}

