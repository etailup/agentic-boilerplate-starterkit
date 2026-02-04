import Image from "next/image"

interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: "sm" | "md" | "lg"
}

const sizeMap = { sm: 32, md: 40, lg: 64 }
const classMap = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-16 h-16 text-xl",
}

export function Avatar({ src, name, size = "md" }: AvatarProps) {
  const initials = name
    ? name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?"

  if (src) {
    return (
      <div className={`avatar ${classMap[size]} rounded-full overflow-hidden`}>
        <Image
          src={src}
          alt={name || "Avatar"}
          width={sizeMap[size]}
          height={sizeMap[size]}
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  return (
    <div className="avatar placeholder">
      <div className={`bg-primary text-primary-content rounded-full ${classMap[size]} flex items-center justify-center`}>
        <span>{initials}</span>
      </div>
    </div>
  )
}
