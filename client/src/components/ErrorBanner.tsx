interface ErrorBannerProps {
  message: string | null
  onDismiss: () => void
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  if (!message) return null

  return (
    <div role="alert">
      {message}
      <button type="button" aria-label="Dismiss" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  )
}
