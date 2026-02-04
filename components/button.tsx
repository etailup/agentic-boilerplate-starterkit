"use client"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  variant?: "primary" | "secondary" | "accent" | "ghost" | "outline" | "error"
  size?: "sm" | "md" | "lg"
}

export function Button({
  children,
  loading,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const variantClass = variant === "outline" ? "btn-outline" : `btn-${variant}`
  const sizeClass = size === "md" ? "" : `btn-${size}`

  return (
    <button
      className={`btn ${variantClass} ${sizeClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="loading loading-spinner loading-sm" />}
      {children}
    </button>
  )
}
