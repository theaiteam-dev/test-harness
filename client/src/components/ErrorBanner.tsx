interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div role="alert" className="flex items-center justify-between bg-black text-white px-4 py-3">
      <span>{message}</span>
      <button
        aria-label="Dismiss error"
        onClick={onDismiss}
        className="ml-4 text-white hover:text-gray-300"
      >
        ✕
      </button>
    </div>
  );
}
