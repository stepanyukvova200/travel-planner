import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { useTripStore } from '@/store/tripStore'
import { buildOptimizedRoute, computeRouteLength } from '@/utils/route'

export const TripList = () => {
  const tripsMap = useTripStore((state) => state.trips)
  const trips = useMemo(
    () => Object.values(tripsMap).sort((a, b) => (a.startDate > b.startDate ? 1 : -1)),
    [tripsMap],
  )

  if (!trips.length) {
    return (
      <div className="card">
        <p className="section-title">Мої подорожі</p>
        <p>Поки що немає жодного маршруту. Створіть першу подорож.</p>
      </div>
    )
  }

  return (
    <div className="grid two">
      {trips.map((trip) => {
        const orderedPoints = buildOptimizedRoute(trip.points.filter((point) => point.status !== 'rejected'))
        const distance = computeRouteLength(orderedPoints)
        const pending = trip.points.filter((point) => point.status === 'pending').length
        return (
          <div key={trip.id} className="trip-card card">
            <div className="trip-card-head">
              <div>
                <p className="trip-card-eyebrow">
                  {trip.origin} → {trip.destination}
                </p>
                <h3>{trip.name}</h3>
              </div>
              <span className="tag success">{trip.points.length} точок</span>
            </div>
            <p className="trip-card-description">{trip.description}</p>
            <div className="trip-card-meta">
              <div>
                <p>Учасники</p>
                <div className="trip-participant-list">
                  {trip.participants.map((participant) => (
                    <span
                      key={participant.id}
                      className="participant-chip"
                      style={{ background: participant.color }}
                      title={participant.email}
                    >
                      {participant.name[0]}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p>Дистанція</p>
                <strong>{distance ? `${distance.toFixed(1)} км` : 'Очікує точок'}</strong>
              </div>
              <div>
                <p>Голосування</p>
                <strong>{pending ? `${pending} активні` : 'Все узгоджено'}</strong>
              </div>
            </div>
            <div className="trip-card-footer">
              <Link to={`/trip/${trip.id}`} className="btn btn-primary">
                Відкрити
              </Link>
              <span className="trip-card-dates">
                {trip.startDate} – {trip.endDate}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

