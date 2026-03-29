export function EmptyState() {
  return (
    <div className="py-8 text-center text-black">
      <p>No todos yet</p>
    </div>
  )
}

interface ErrorBannerProps {
  message: string
  onDismiss: () => void
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2 border border-black bg-white">
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="ml-4 px-2 py-1 border border-black text-sm"
        aria-label="Dismiss"
      >
        Dismiss
      </button>
    </div>
  )
}
