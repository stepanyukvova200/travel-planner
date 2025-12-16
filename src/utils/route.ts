import type { TripPoint } from '@/types/trip'

const toRad = (value: number) => (value * Math.PI) / 180

export const haversineDistance = (a: TripPoint, b: TripPoint) => {
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2)

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export const buildOptimizedRoute = (points: TripPoint[]) => {
  if (points.length <= 2) return points
  const remaining = [...points]
  const ordered: TripPoint[] = []
  let current = remaining.shift()!
  ordered.push(current)

  while (remaining.length) {
    remaining.sort((a, b) => haversineDistance(current, a) - haversineDistance(current, b))
    current = remaining.shift()!
    ordered.push(current)
  }

  return ordered
}

export const computeRouteLength = (points: TripPoint[]) => {
  if (points.length < 2) return 0
  let sum = 0
  for (let i = 1; i < points.length; i += 1) {
    sum += haversineDistance(points[i - 1], points[i])
  }
  return sum
}

