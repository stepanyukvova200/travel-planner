import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { useTripStore } from '@/store/tripStore'
import { useCollaborationStore } from '@/store/userStore'

export const ShareTripPage = () => {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const trips = useTripStore((state) => state.trips)
  const addParticipant = useTripStore((state) => state.addParticipant)
  const setActiveParticipant = useCollaborationStore((state) => state.setActiveParticipant)
  const [state, setState] = useState({ name: '', email: '' })
  const [error, setError] = useState<string | null>(null)

  const trip = useMemo(() => {
    const list = Object.values(trips)
    return list.find((item) => item.shareCode === code)
  }, [trips, code])

  const handleJoin = (event: FormEvent) => {
    event.preventDefault()
    if (!trip || !state.name.trim()) {
      setError('Заповніть ім’я, щоб приєднатися')
      return
    }
    const participant = addParticipant(trip.id, {
      name: state.name,
      email: state.email,
    })
    if (participant) {
      setActiveParticipant(participant.id)
      navigate(`/trip/${trip.id}`)
    }
  }

  if (!trip) {
    return (
      <div className="card">
        <p>Посилання недійсне або подорож була видалена.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          На головну
        </button>
      </div>
    )
  }

  return (
    <div className="card share-join">
      <p className="section-title">Доєднатися до подорожі</p>
      <h2>{trip.name}</h2>
      <p>
        Маршрут: {trip.origin} → {trip.destination}
      </p>
      <form onSubmit={handleJoin}>
        <label>
          Ім’я
          <input
            value={state.name}
            onChange={(event) => setState({ ...state, name: event.target.value })}
            placeholder="Ваше ім’я"
            required
          />
        </label>
        <label>
          Email
          <input
            value={state.email}
            onChange={(event) => setState({ ...state, email: event.target.value })}
            placeholder="you@example.com"
          />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="btn btn-primary">
          Приєднатися
        </button>
      </form>
    </div>
  )
}

