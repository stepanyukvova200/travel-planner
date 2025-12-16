import type { TripPoint } from '@/types/trip'

type PointListProps = {
  points: TripPoint[]
}

export const PointList = ({ points }: PointListProps) => {
  if (!points.length) {
    return (
      <div className="card">
        <p className="section-title">Точки маршруту</p>
        <p>Ще немає жодної точки. Додайте її на мапі або через пошук.</p>
      </div>
    )
  }

  const grouped: Record<TripPoint['status'], TripPoint[]> = {
    approved: [],
    pending: [],
    rejected: [],
  }

  points.forEach((point) => {
    grouped[point.status].push(point)
  })

  const renderGroup = (status: TripPoint['status'], label: string) => (
    <div key={status}>
      <p className="point-group-title">
        {label} <span>({grouped[status].length})</span>
      </p>
      <div className="list">
        {grouped[status].map((point) => (
          <div key={point.id} className="list-item">
            <div>
              <p className="point-title">{point.label}</p>
              <p className="point-description">{point.description ?? 'Без опису'}</p>
            </div>
            <div className="point-votes">
              <span className="tag success">
                За {Object.values(point.votes).filter((vote) => vote === 'yes').length}
              </span>
              <span className="tag danger">
                Проти {Object.values(point.votes).filter((vote) => vote === 'no').length}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="card">
      <div className="section-title">Точки маршруту</div>
      <div className="point-groups">
        {renderGroup('approved', 'Погоджено')}
        {renderGroup('pending', 'Очікує голосування')}
        {renderGroup('rejected', 'Відхилено')}
      </div>
    </div>
  )
}

