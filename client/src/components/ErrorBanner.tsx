interface ErrorBannerProps {
  error: string | null
  onDismiss: () => void
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) return null

  return (
    <div role="alert" className="flex items-center justify-between border border-black bg-gray-100 px-4 py-3 text-black">
      <span>{error}</span>
      <button
        aria-label="dismiss"
        onClick={onDismiss}
        className="ml-4 font-semibold underline"
      >
        Dismiss
      </button>
    </div>
  )
}
