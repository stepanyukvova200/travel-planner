import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { TripMap } from '@/components/map/TripMap'
import { ShareLinkPanel } from '@/features/trips/components/ShareLinkPanel'
import { ParticipantBoard } from '@/features/trips/components/ParticipantBoard'
import { PointComposer } from '@/features/trips/components/PointComposer'
import { PointList } from '@/features/trips/components/PointList'
import { VotingPanel } from '@/features/trips/components/VotingPanel'
import { useTripStore } from '@/store/tripStore'
import { useCollaborationStore } from '@/store/userStore'

export const TripDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const trip = useTripStore((state) => (id ? state.trips[id] : undefined))
  const addPoint = useTripStore((state) => state.addPoint)
  const setActiveTrip = useCollaborationStore((state) => state.setActiveTrip)
  const activeParticipantId = useCollaborationStore((state) => state.activeParticipantId)
  const setActiveParticipant = useCollaborationStore((state) => state.setActiveParticipant)

  useEffect(() => {
    if (trip && !activeParticipantId && trip.participants.length) {
      setActiveParticipant(trip.participants[0].id)
    }
  }, [trip, activeParticipantId, setActiveParticipant])

  useEffect(() => {
    setActiveTrip(id ?? null)
    return () => setActiveTrip(null)
  }, [id, setActiveTrip])

  if (!trip) {
    return (
      <div className="card">
        <p>Подорож не знайдена. Поверніться на <button className="btn btn-ghost" onClick={() => navigate('/')}>дашборд</button>.</p>
      </div>
    )
  }

  const proposerId = activeParticipantId ?? trip.participants[0]?.id ?? ''

  const handleCreatePoint = ({
    label,
    lat,
    lng,
    description,
  }: {
    label: string
    lat: number
    lng: number
    description?: string
  }) => {
    if (!proposerId) return
    addPoint({ tripId: trip.id, label, lat, lng, description, proposerId })
  }

  const handleMapClick = (lat: number, lng: number) => {
    const label = window.prompt('Назва точки?')
    if (label) {
      handleCreatePoint({ label, lat, lng })
    }
  }

  return (
    <div className="grid detail-grid">
      <header className="trip-header">
        <div>
          <p className="trip-route">
            {trip.origin} → {trip.destination}
          </p>
          <h2>{trip.name}</h2>
          <p className="trip-dates">
            {trip.startDate} – {trip.endDate}
          </p>
        </div>
        <div className="trip-header-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/')}>
            ← До списку
          </button>
        </div>
      </header>

      <ShareLinkPanel tripId={trip.id} shareCode={trip.shareCode} />
      <ParticipantBoard
        participants={trip.participants}
        activeParticipantId={activeParticipantId}
        onSelect={(participantId) => setActiveParticipant(participantId)}
      />

      <section className="grid two">
        <PointComposer onCreate={handleCreatePoint} disabled={!proposerId} />
        <VotingPanel tripId={trip.id} points={trip.points} participantId={activeParticipantId} />
      </section>

      <section className="grid two">
        <div className="card map-card">
          <p className="section-title">Мапа маршруту</p>
          <TripMap points={trip.points} onMapClick={handleMapClick} />
          <p className="map-hint">Натисніть на мапу, щоб запропонувати нову точку маршруту.</p>
        </div>
        <PointList points={trip.points} />
      </section>
    </div>
  )
}

