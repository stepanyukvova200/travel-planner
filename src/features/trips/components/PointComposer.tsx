import { useState } from 'react'
import type { FormEvent } from 'react'

import { geocodePlace } from '@/services/geocoding'

type PointComposerProps = {
  onCreate: (payload: { label: string; lat: number; lng: number; description?: string }) => void
  disabled?: boolean
}

export const PointComposer = ({ onCreate, disabled }: PointComposerProps) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<
    Array<{ id: string; name: string; lat: number; lng: number }>
  >([])
  const [loading, setLoading] = useState(false)
  const [manual, setManual] = useState({ label: '', lat: '', lng: '', description: '' })
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const suggestions = await geocodePlace(query)
      setResults(suggestions)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Сталася помилка')
    } finally {
      setLoading(false)
    }
  }

  const handleManualAdd = () => {
    if (!manual.label || !manual.lat || !manual.lng) return
    onCreate({
      label: manual.label,
      lat: Number(manual.lat),
      lng: Number(manual.lng),
      description: manual.description,
    })
    setManual({ label: '', lat: '', lng: '', description: '' })
  }

  const handleSuggestionClick = (suggestion: { name: string; lat: number; lng: number }) => {
    onCreate({ label: suggestion.name, lat: suggestion.lat, lng: suggestion.lng })
    setQuery('')
    setResults([])
  }

  return (
    <div className="card">
      <div className="section-title">Додати точку маршруту</div>
      <form onSubmit={handleSearch} className="geo-search">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Наприклад, Буковель або Лазещина"
          disabled={disabled}
        />
        <button type="submit" className="btn btn-primary" disabled={disabled || !query || loading}>
          {loading ? 'Пошук…' : 'Знайти'}
        </button>
      </form>
      {error && <p className="error-text">{error}</p>}
      {!!results.length && (
        <div className="search-results">
          {results.map((result) => (
            <button
              key={result.id}
              type="button"
              onClick={() => handleSuggestionClick(result)}
              className="search-result-item"
              disabled={disabled}
            >
              {result.name}
            </button>
          ))}
        </div>
      )}

      <div className="divider" />

      <div className="manual-coordinates">
        <div className="grid two">
          <label>
            Назва
            <input
              value={manual.label}
              onChange={(event) => setManual({ ...manual, label: event.target.value })}
              placeholder="Назва точки"
              disabled={disabled}
            />
          </label>
          <label>
            Опис
            <input
              value={manual.description}
              onChange={(event) => setManual({ ...manual, description: event.target.value })}
              placeholder="Короткий опис"
              disabled={disabled}
            />
          </label>
        </div>
        <div className="grid two">
          <label>
            Широта
            <input
              value={manual.lat}
              onChange={(event) => setManual({ ...manual, lat: event.target.value })}
              placeholder="48.123"
              disabled={disabled}
            />
          </label>
          <label>
            Довгота
            <input
              value={manual.lng}
              onChange={(event) => setManual({ ...manual, lng: event.target.value })}
              placeholder="24.987"
              disabled={disabled}
            />
          </label>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={handleManualAdd}
          disabled={disabled || !manual.label || !manual.lat || !manual.lng}
        >
          Додати вручну
        </button>
      </div>
    </div>
  )
}

