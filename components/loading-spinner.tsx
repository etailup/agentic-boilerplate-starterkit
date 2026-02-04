interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  message?: string
}

export function LoadingSpinner({ size = "lg", message }: LoadingSpinnerProps) {
  return (
    <div className="text-center">
      <span className={`loading loading-spinner loading-${size} text-primary`} />
      {message && <p className="mt-4 text-base-content/70">{message}</p>}
    </div>
  )
}
