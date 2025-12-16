import type { TripParticipant } from '@/types/trip'

type ParticipantBoardProps = {
  participants: TripParticipant[]
  activeParticipantId?: string | null
  onSelect: (participantId: string) => void
}

export const ParticipantBoard = ({
  participants,
  activeParticipantId,
  onSelect,
}: ParticipantBoardProps) => {
  return (
    <div className="card participant-board">
      <div className="participant-board-head">
        <div>
          <p className="section-title">Учасники групи</p>
          <p className="participant-board-caption">
            Оберіть себе, щоб голосувати й додавати точки
          </p>
        </div>
        <span className="tag warning">{participants.length} учасників</span>
      </div>
      <div className="participant-board-grid">
        {participants.map((participant) => {
          const isActive = participant.id === activeParticipantId
          return (
            <button
              key={participant.id}
              type="button"
              className={`participant-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(participant.id)}
            >
              <span className="participant-avatar" style={{ background: participant.color }}>
                {participant.name?.[0] ?? '?'}
              </span>
              <div>
                <p className="participant-name">{participant.name}</p>
                <p className="participant-email">{participant.email || 'без email'}</p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

