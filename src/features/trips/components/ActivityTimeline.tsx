import { useMemo } from 'react'

import { useTripStore } from '@/store/tripStore'
import dayjs from '@/lib/dayjs'

const typeToEmoji: Record<string, string> = {
  trip_created: '🆕',
  participant_joined: '🧑‍🤝‍🧑',
  point_added: '📍',
  vote_registered: '🗳️',
  status_changed: '✅',
}

export const ActivityTimeline = () => {
  const tripsMap = useTripStore((state) => state.trips)
  const entries = useMemo(() => {
    return Object.values(tripsMap)
      .flatMap((trip) => trip.activity.map((activity) => ({ ...activity, tripName: trip.name })))
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
      .slice(0, 8)
  }, [tripsMap])

  if (!entries.length) {
    return null
  }

  return (
    <div className="card">
      <div className="section-title">Останні події</div>
      <div className="activity-feed">
        {entries.map((entry) => (
          <div key={entry.id} className="activity-item">
            <div className="activity-icon">{typeToEmoji[entry.type] ?? 'ℹ️'}</div>
            <div>
              <p className="activity-title">{entry.message}</p>
              <p className="activity-subtitle">
                {entry.tripName} • {dayjs(entry.timestamp).fromNow()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

