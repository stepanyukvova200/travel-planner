import { useMemo } from 'react'

import { useTripStore } from '@/store/tripStore'

export const useTrip = (tripId?: string) => {
  const trips = useTripStore((state) => state.trips)
  return useMemo(() => (tripId ? trips[tripId] : undefined), [trips, tripId])
}

