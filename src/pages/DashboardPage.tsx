import { TripCreationForm } from '@/features/trips/components/TripCreationForm'
import { TripList } from '@/features/trips/components/TripList'
import { ActivityTimeline } from '@/features/trips/components/ActivityTimeline'
import { useTripInsights } from '@/features/trips/hooks/useTripInsights'

const statsLabels = [
  { key: 'totalTrips', label: 'Активні подорожі', suffix: '' },
  { key: 'totalParticipants', label: 'Учасники', suffix: '' },
  { key: 'pendingVotes', label: 'Голосування', suffix: ' активні' },
  { key: 'upcomingTrips', label: 'Найближчі старти', suffix: '' },
] as const

export const DashboardPage = () => {
  const insights = useTripInsights()

  return (
    <div className="grid dashboard-grid">
      <section className="grid two stats-grid">
        {statsLabels.map((stat) => (
          <div key={stat.key} className="stat-card card">
            <p className="stat-label">{stat.label}</p>
            <h2>{insights[stat.key]}{stat.suffix}</h2>
          </div>
        ))}
      </section>

      <section className="grid two">
        <TripCreationForm />
        <PlanningHighlights />
      </section>

      <TripList />
      <ActivityTimeline />
    </div>
  )
}

const PlanningHighlights = () => (
  <div className="card highlights">
    <p className="section-title">Методика командного планування</p>
    <ul className="highlight-list">
      <li>Обирайте точки на карті або через пошук — система будує оптимальний маршрут.</li>
      <li>Запрошуйте друзів через унікальне посилання та голосуйте за кожну зупинку.</li>
    </ul>
  </div>          
)

