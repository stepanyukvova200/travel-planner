import { useMemo, useState } from 'react'

type ShareLinkPanelProps = {
  tripId: string
  shareCode: string
}

export const ShareLinkPanel = ({ tripId, shareCode }: ShareLinkPanelProps) => {
  const [copied, setCopied] = useState(false)
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return ''
    const origin = window.location.origin
    return `${origin}/share/${shareCode}?trip=${tripId}`
  }, [shareCode, tripId])

  const handleCopy = async () => {
    if (!shareUrl) return
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = shareUrl
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="card share-panel">
      <div>
        <p className="section-title">Запросити команду</p>
        <p className="share-panel-subtitle">
          Поділіться посиланням, щоб друзі могли проголосувати за нові точки маршруту.
        </p>
      </div>
      <div className="share-panel-row">
        <code className="share-link">{shareUrl}</code>
        <button type="button" className="btn btn-primary" onClick={handleCopy}>
          {copied ? 'Скопійовано' : 'Скопіювати'}
        </button>
      </div>
    </div>
  )
}

