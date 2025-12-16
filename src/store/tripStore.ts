import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type {
  ActivityEntry,
  CreateTripPayload,
  Trip,
  TripParticipant,
  TripPoint,
  TripPointStatus,
  VoteDecision,
} from '@/types/trip'
import { createId } from '@/utils/id'
import { nextColor } from '@/utils/colors'
import dayjs from '@/lib/dayjs'

type AddPointPayload = {
  tripId: string
  label: string
  lat: number
  lng: number
  description?: string
  proposerId: string
}

type VotePayload = {
  tripId: string
  pointId: string
  participantId: string
  decision: VoteDecision
}

type TripStore = {
  trips: Record<string, Trip>
  createTrip: (payload: CreateTripPayload) => string
  addParticipant: (
    tripId: string,
    participant: Pick<TripParticipant, 'name' | 'email'> & { isOwner?: boolean },
  ) => TripParticipant | undefined
  addPoint: (payload: AddPointPayload) => TripPoint | undefined
  removePoint: (tripId: string, pointId: string) => void
  recordVote: (payload: VotePayload) => void
  getTripByShareCode: (code: string) => Trip | undefined
  touchTrip: (tripId: string) => void
}

const createActivity = (data: Omit<ActivityEntry, 'id' | 'timestamp'>): ActivityEntry => ({
  id: createId('act'),
  timestamp: dayjs().toISOString(),
  ...data,
})

const bootstrapTrip = (): Trip => {
  const createdAt = dayjs().subtract(2, 'day').toISOString()
  const participants: TripParticipant[] = [
    {
      id: createId('usr'),
      name: 'Вікторія',
      email: 'victoria@example.com',
      color: nextColor(),
      joinedAt: createdAt,
      isOwner: true,
    },
    {
      id: createId('usr'),
      name: 'Іван',
      email: 'ivan@example.com',
      color: nextColor(),
      joinedAt: createdAt,
    },
    {
      id: createId('usr'),
      name: 'Марко',
      email: 'mark@travel.com',
      color: nextColor(),
      joinedAt: createdAt,
    },
  ]

  const points: TripPoint[] = [
    {
      id: createId('point'),
      label: 'Верховина',
      lat: 48.1548,
      lng: 24.7934,
      description: 'Етно-музей “Хата-стая” та дегустація сиру',
      proposerId: participants[0].id,
      createdAt,
      status: 'approved',
      votes: {
        [participants[0].id]: 'yes',
        [participants[1].id]: 'yes',
      },
    },
    {
      id: createId('point'),
      label: 'Яремче',
      lat: 48.4573,
      lng: 24.5575,
      description: 'Водоспад Пробій та сувенірний ринок',
      proposerId: participants[1].id,
      createdAt,
      status: 'approved',
      votes: {
        [participants[0].id]: 'yes',
        [participants[1].id]: 'yes',
        [participants[2].id]: 'yes',
      },
    },
    {
      id: createId('point'),
      label: 'Буковель',
      lat: 48.3554,
      lng: 24.4006,
      description: 'Катання на канатній дорозі та SPA',
      proposerId: participants[2].id,
      createdAt,
      status: 'pending',
      votes: {
        [participants[2].id]: 'yes',
      },
    },
  ]

  const tripId = createId('trip')

  return {
    id: tripId,
    name: 'Карпати: спільна мандрівка',
    description:
      'Подорож мальовничими місцями Карпат із зупинками у Верховині, Яремче та Буковелі.',
    origin: 'Львів',
    destination: 'Карпатський НПП',
    startDate: dayjs().add(10, 'day').format('YYYY-MM-DD'),
    endDate: dayjs().add(14, 'day').format('YYYY-MM-DD'),
    participants,
    points,
    activity: [
      createActivity({
        tripId,
        type: 'trip_created',
        message: 'Створено групову подорож “Карпати: спільна мандрівка”',
        actorId: participants[0].id,
      }),
    ],
    shareCode: createId('share'),
    createdAt,
    updatedAt: createdAt,
  }
}

const initialTrips = () => {
  const trip = bootstrapTrip()
  return { [trip.id]: trip }
}

const persistOptions = {
  name: 'collective-travel-planner',
}

export const useTripStore = create<TripStore>()(
  persist(
    (set, get) => ({
      trips: initialTrips(),

      touchTrip: (tripId) => {
        set((state) => {
          const trip = state.trips[tripId]
          if (!trip) return state
          return {
            trips: {
              ...state.trips,
              [tripId]: { ...trip, updatedAt: dayjs().toISOString() },
            },
          }
        })
      },

      createTrip: (payload) => {
        const now = dayjs().toISOString()
        const participants: TripParticipant[] = payload.participants.map((item, index) => ({
          id: createId('usr'),
          name: item.name || `Учасник ${index + 1}`,
          email: item.email,
          color: nextColor(),
          joinedAt: now,
          isOwner: index === 0,
        }))

        const tripId = createId('trip')

        const newTrip: Trip = {
          id: tripId,
          name: payload.name,
          description: payload.description,
          origin: payload.origin,
          destination: payload.destination,
          startDate: payload.startDate,
          endDate: payload.endDate,
          participants,
          points: [],
          activity: [
            createActivity({
              tripId,
              type: 'trip_created',
              message: `Створено подорож “${payload.name}”`,
              actorId: participants[0]?.id,
            }),
          ],
          shareCode: createId('share'),
          createdAt: now,
          updatedAt: now,
        }

        set((state) => ({
          trips: {
            ...state.trips,
            [newTrip.id]: newTrip,
          },
        }))

        return tripId
      },

      addParticipant: (tripId, participantData) => {
        const trip = get().trips[tripId]
        if (!trip) return undefined

        const participant: TripParticipant = {
          id: createId('usr'),
          name: participantData.name,
          email: participantData.email,
          color: nextColor(),
          joinedAt: dayjs().toISOString(),
          isOwner: participantData.isOwner,
        }

        const nextTrip: Trip = {
          ...trip,
          participants: [...trip.participants, participant],
          activity: [
            createActivity({
              tripId,
              type: 'participant_joined',
              message: `${participant.name} доєднався до подорожі`,
              actorId: participant.id,
            }),
            ...trip.activity,
          ],
          updatedAt: dayjs().toISOString(),
        }

        set((state) => ({
          trips: { ...state.trips, [tripId]: nextTrip },
        }))

        return participant
      },

      addPoint: ({ tripId, label, lat, lng, proposerId, description }) => {
        const trip = get().trips[tripId]
        if (!trip) return undefined

        const newPoint: TripPoint = {
          id: createId('point'),
          label,
          lat,
          lng,
          description,
          proposerId,
          createdAt: dayjs().toISOString(),
          status: 'pending',
          votes: proposerId ? { [proposerId]: 'yes' } : {},
        }

        const nextTrip: Trip = {
          ...trip,
          points: [...trip.points, newPoint],
          activity: [
            createActivity({
              tripId,
              type: 'point_added',
              message: `Додано нову точку маршруту: ${label}`,
              actorId: proposerId,
            }),
            ...trip.activity,
          ],
          updatedAt: dayjs().toISOString(),
        }

        set((state) => ({
          trips: { ...state.trips, [tripId]: nextTrip },
        }))

        return newPoint
      },

      removePoint: (tripId, pointId) => {
        const trip = get().trips[tripId]
        if (!trip) return
        const nextTrip: Trip = {
          ...trip,
          points: trip.points.filter((point) => point.id !== pointId),
          updatedAt: dayjs().toISOString(),
        }

        set((state) => ({
          trips: { ...state.trips, [tripId]: nextTrip },
        }))
      },

      recordVote: ({ tripId, pointId, participantId, decision }) => {
        const trip = get().trips[tripId]
        if (!trip) return
        const point = trip.points.find((p) => p.id === pointId)
        if (!point) return

        const votes = {
          ...point.votes,
          [participantId]: decision,
        }

        const nextStatus = calculatePointStatus(votes, trip.participants.length, point.status)

        const updatedPoint: TripPoint = {
          ...point,
          votes,
          status: nextStatus,
        }

        const nextTrip: Trip = {
          ...trip,
          points: trip.points.map((p) => (p.id === pointId ? updatedPoint : p)),
          activity: [
            createActivity({
              tripId,
              type: 'vote_registered',
              message: `Голос ${decision === 'yes' ? '“За”' : '“Проти”'} за точку ${point.label}`,
              actorId: participantId,
            }),
            ...(nextStatus !== point.status
              ? [
                  createActivity({
                    tripId,
                    type: 'status_changed',
                    message: `Статус точки ${point.label} → ${translateStatus(nextStatus)}`,
                  }),
                ]
              : []),
            ...trip.activity,
          ],
          updatedAt: dayjs().toISOString(),
        }

        set((state) => ({
          trips: { ...state.trips, [tripId]: nextTrip },
        }))
      },

      getTripByShareCode: (code) => {
        const entries = Object.values(get().trips)
        return entries.find((trip) => trip.shareCode === code)
      },
    }),
    persistOptions,
  ),
)

const calculatePointStatus = (
  votes: TripPoint['votes'],
  participantsCount: number,
  currentStatus: TripPointStatus,
): TripPointStatus => {
  if (currentStatus === 'approved' || currentStatus === 'rejected') {
    return currentStatus
  }

  const yesVotes = Object.values(votes).filter((vote) => vote === 'yes').length
  const noVotes = Object.values(votes).filter((vote) => vote === 'no').length
  const majority = Math.floor(participantsCount / 2) + 1

  if (yesVotes >= majority) return 'approved'
  if (noVotes >= majority) return 'rejected'
  return 'pending'
}

const translateStatus = (status: TripPointStatus) => {
  switch (status) {
    case 'approved':
      return 'Погоджено'
    case 'rejected':
      return 'Відхилено'
    default:
      return 'Очікує голосів'
  }
}

