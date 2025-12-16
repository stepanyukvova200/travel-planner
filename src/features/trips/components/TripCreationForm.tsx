import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { useTripStore } from '@/store/tripStore'

type ParticipantInput = {
  name: string
  email: string
}

const emptyParticipant = (): ParticipantInput => ({ name: '', email: '' })

export const TripCreationForm = () => {
  const navigate = useNavigate()
  const createTrip = useTripStore((state) => state.createTrip)
  const [state, setState] = useState({
    name: '',
    description: '',
    origin: '',
    destination: '',
    startDate: '',
    endDate: '',
  })
  const [participants, setParticipants] = useState<ParticipantInput[]>([
    { name: 'Організатор', email: '' },
    emptyParticipant(),
  ])
  const [submitting, setSubmitting] = useState(false)

  const isValid = useMemo(() => {
    return (
      state.name.trim().length > 2 &&
      state.origin.trim().length > 2 &&
      state.destination.trim().length > 2 &&
      state.startDate !== '' &&
      state.endDate !== '' &&
      participants.some((participant) => participant.name.trim())
    )
  }, [state, participants])

  const handleParticipantChange = (index: number, field: keyof ParticipantInput, value: string) => {
    setParticipants((prev) =>
      prev.map((participant, idx) =>
        idx === index ? { ...participant, [field]: value } : participant,
      ),
    )
  }

  const addParticipantField = () => {
    setParticipants((prev) => [...prev, emptyParticipant()])
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!isValid) return
    setSubmitting(true)
    const tripId = createTrip({
      ...state,
      participants: participants.filter((participant) => participant.name.trim().length > 0),
    })
    setSubmitting(false)
    if (tripId) {
      setState({
        name: '',
        description: '',
        origin: '',
        destination: '',
        startDate: '',
        endDate: '',
      })
      setParticipants([{ name: 'Організатор', email: '' }, emptyParticipant()])
      navigate(`/trip/${tripId}`)
    }
  }

  return (
    <div className="card">
      <div className="section-title">Нова подорож</div>
      <form onSubmit={handleSubmit}>
        <label>
          Назва
          <input
            value={state.name}
            onChange={(event) => setState({ ...state, name: event.target.value })}
            placeholder="Мандрівка Карпатами"
            required
          />
        </label>
        <label>
          Маршрут (відправлення → призначення)
          <div className="grid two">
            <input
              value={state.origin}
              onChange={(event) => setState({ ...state, origin: event.target.value })}
              placeholder="Львів"
              required
            />
            <input
              value={state.destination}
              onChange={(event) => setState({ ...state, destination: event.target.value })}
              placeholder="Рахів"
              required
            />
          </div>
        </label>
        <label>
          Дати
          <div className="grid two">
            <input
              type="date"
              value={state.startDate}
              onChange={(event) => setState({ ...state, startDate: event.target.value })}
              required
            />
            <input
              type="date"
              value={state.endDate}
              onChange={(event) => setState({ ...state, endDate: event.target.value })}
              required
            />
          </div>
        </label>
        <label>
          Опис
          <textarea
            rows={3}
            value={state.description}
            onChange={(event) => setState({ ...state, description: event.target.value })}
            placeholder="Опишіть загальну ідею та очікування від подорожі"
          />
        </label>

        <div>
          <p className="section-title">Учасники</p>
          <div className="grid two">
            {participants.map((participant, index) => (
              <div key={index} className="participant-form-row">
                <input
                  value={participant.name}
                  placeholder="Ім'я"
                  onChange={(event) =>
                    handleParticipantChange(index, 'name', event.target.value)
                  }
                />
                <input
                  value={participant.email}
                  placeholder="Email (необов'язково)"
                  onChange={(event) =>
                    handleParticipantChange(index, 'email', event.target.value)
                  }
                />
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-ghost" onClick={addParticipantField}>
            + Додати учасника
          </button>
        </div>

        <button type="submit" className="btn btn-primary" disabled={!isValid || submitting}>
          Створити подорож
        </button>
      </form>
    </div>
  )
}

