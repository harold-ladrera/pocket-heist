import styles from "./Avatar.module.css"

interface AvatarProps {
  name: string
}

// PascalCase names (e.g. "JohnDoe") use the first 2 uppercase letters,
// anything else falls back to the first letter
function getInitials(name: string) {
  const trimmed = name.trim()
  const isPascalCase = /^[A-Z][a-z0-9]*([A-Z][a-z0-9]*)+$/.test(trimmed)

  if (isPascalCase) {
    return (trimmed.match(/[A-Z]/g) ?? []).slice(0, 2).join("")
  }
  return trimmed.charAt(0).toUpperCase()
}

export default function Avatar({ name }: AvatarProps) {
  return (
    <span className={styles.avatar} role="img" aria-label={name}>
      {getInitials(name)}
    </span>
  )
}
