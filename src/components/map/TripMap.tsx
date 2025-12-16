import { useEffect, useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMapEvents } from 'react-leaflet'
import type { LatLngExpression, LeafletMouseEvent } from 'leaflet'

import type { TripPoint } from '@/types/trip'
import { buildOptimizedRoute } from '@/utils/route'
import { getRoute } from '@/services/routing'

type TripMapProps = {
  points: TripPoint[]
  onMapClick?: (lat: number, lng: number) => void
}

const statusColors: Record<TripPoint['status'], string> = {
  approved: '#22c55e',
  pending: '#fbbf24',
  rejected: '#ef4444',
}

const MapClickHandler = ({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) => {
  useMapEvents({
    click({ latlng }: LeafletMouseEvent) {
      onMapClick?.(latlng.lat, latlng.lng)
    },
  })
  return null
}

export const TripMap = ({ points, onMapClick }: TripMapProps) => {
  const center = useMemo<LatLngExpression>(() => {
    if (!points.length) return [48.3794, 31.1656] // Ukraine center
    const avgLat = points.reduce((sum, point) => sum + point.lat, 0) / points.length
    const avgLng = points.reduce((sum, point) => sum + point.lng, 0) / points.length
    return [avgLat, avgLng]
  }, [points])

  const optimizedPoints = useMemo(
    () => buildOptimizedRoute(points.filter((point) => point.status !== 'rejected')),
    [points],
  )

  const [routePath, setRoutePath] = useState<LatLngExpression[]>([])

  useEffect(() => {
    if (optimizedPoints.length < 2) {
      setRoutePath([])
      return
    }

    // Отримуємо реальний маршрут по дорогах
    const fetchRoute = async () => {
      try {
        const coordinates = optimizedPoints.map((point) => [point.lat, point.lng] as LatLngExpression)
        const route = await getRoute(coordinates)
        setRoutePath(route)
      } catch (error) {
        console.error('Failed to fetch route:', error)
        // У випадку помилки використовуємо прямі лінії
        setRoutePath(optimizedPoints.map((point) => [point.lat, point.lng] as LatLngExpression))
      }
    }

    fetchRoute()
  }, [optimizedPoints])

  return (
    <div className="map-shell">
      <MapContainer center={center} zoom={7} scrollWheelZoom style={{ height: '100%', borderRadius: 16 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={onMapClick} />
        {routePath.length >= 2 && (
          <Polyline positions={routePath} color="#2563eb" weight={4} opacity={0.7} />
        )}
        {points.map((point) => (
          <CircleMarker
            key={point.id}
            center={[point.lat, point.lng]}
            radius={10}
            pathOptions={{ color: statusColors[point.status], fillOpacity: 0.85 }}
          >
            <Tooltip direction="top">
              <strong>{point.label}</strong>
              <br />
              Статус: {translateStatus(point.status)}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}

const translateStatus = (status: TripPoint['status']) => {
  switch (status) {
    case 'approved':
      return 'Погоджено'
    case 'rejected':
      return 'Відхилено'
    default:
      return 'Очікує голосів'
  }
}

