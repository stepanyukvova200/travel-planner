import type { LatLngExpression } from 'leaflet'

export interface RouteResponse {
  code: string
  routes: Array<{
    geometry: {
      coordinates: number[][] // [lng, lat][]
    }
    distance: number
    duration: number
  }>
}

/**
 * Отримує маршрут по дорогах між точками через OSRM API
 * @param coordinates Масив координат у форматі [lat, lng]
 * @returns Promise з масивом координат маршруту [lat, lng][]
 */
export async function getRoute(coordinates: LatLngExpression[]): Promise<LatLngExpression[]> {
  if (coordinates.length < 2) {
    return coordinates
  }

  try {
    // OSRM використовує формат lng,lat;lng,lat
    const coordinatesString = coordinates
      .map((coord) => {
        const [lat, lng] = Array.isArray(coord) ? coord : [coord.lat, coord.lng]
        return `${lng},${lat}`
      })
      .join(';')

    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordinatesString}?overview=full&geometries=geojson`,
    )

    if (!response.ok) {
      throw new Error(`OSRM API error: ${response.status}`)
    }

    const data: RouteResponse = await response.json()

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      // Якщо не вдалося отримати маршрут, повертаємо прямі лінії
      return coordinates
    }

    // Конвертуємо координати з [lng, lat] в [lat, lng] для Leaflet
    const routeCoordinates = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng] as LatLngExpression)

    return routeCoordinates
  } catch (error) {
    console.error('Error fetching route from OSRM:', error)
    // У випадку помилки повертаємо прямі лінії
    return coordinates
  }
}

/**
 * Отримує маршрут між двома точками
 */
export async function getRouteBetweenPoints(
  from: LatLngExpression,
  to: LatLngExpression,
): Promise<LatLngExpression[]> {
  return getRoute([from, to])
}

