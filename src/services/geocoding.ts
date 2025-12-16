import type { GeocodeSuggestion } from '@/types/trip'
import { createId } from '@/utils/id'

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'

export const geocodePlace = async (query: string) => {
  if (!query.trim()) return [] as GeocodeSuggestion[]

  const params = new URLSearchParams({
    format: 'json',
    q: query,
    addressdetails: '1',
    polygon_geojson: '0',
    limit: '5',
  })

  const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: {
      'Accept-Language': 'uk,en',
      'User-Agent': 'CollectiveTravelPlanner/1.0',
    },
  })

  if (!response.ok) {
    throw new Error('Не вдалося знайти локацію')
  }

  const raw = (await response.json()) as Array<{
    place_id: number
    display_name: string
    lat: string
    lon: string
  }>

  return raw.map((item) => ({
    id: createId('geo'),
    name: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
  }))
}

