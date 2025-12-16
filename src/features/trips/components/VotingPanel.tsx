import type { TripPoint } from '@/types/trip'
import { useTripStore } from '@/store/tripStore'

type VotingPanelProps = {
  tripId: string
  points: TripPoint[]
  participantId?: string | null
}

export const VotingPanel = ({ tripId, points, participantId }: VotingPanelProps) => {
  const recordVote = useTripStore((state) => state.recordVote)
  const pending = points.filter((point) => point.status === 'pending')

  if (!pending.length) {
    return (
      <div className="card">
        <p className="section-title">Голосування</p>
        <p>Немає активних голосувань — усі точки маршруту погоджені.</p>
      </div>
    )
  }

  if (!participantId) {
    return (
      <div className="card">
        <p className="section-title">Голосування</p>
        <p>Оберіть учасника, щоб голосувати за точки маршруту.</p>
      </div>
    )
  }

  const handleVote = (pointId: string, decision: 'yes' | 'no') => {
    recordVote({ tripId, pointId, participantId, decision })
  }

  return (
    <div className="card">
      <div className="section-title">Голосування</div>
      <div className="vote-list">
        {pending.map((point) => {
          const currentVote = point.votes[participantId]
          const yesVotes = Object.values(point.votes).filter((vote) => vote === 'yes').length
          const noVotes = Object.values(point.votes).filter((vote) => vote === 'no').length
          return (
            <div key={point.id} className="vote-card">
              <div>
                <p className="vote-title">{point.label}</p>
                <p className="vote-subtitle">{point.description ?? 'Без опису'}</p>
              </div>
              <div className="vote-actions">
                <button
                  className={`btn ${currentVote === 'yes' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => handleVote(point.id, 'yes')}
                >
                  За ({yesVotes})
                </button>
                <button
                  className={`btn ${currentVote === 'no' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => handleVote(point.id, 'no')}
                >
                  Проти ({noVotes})
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

