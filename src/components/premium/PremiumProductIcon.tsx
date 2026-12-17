import {
  Building2,
  FileStack,
  Globe2,
  Landmark,
  Shield,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  shield: Shield,
  landmark: Landmark,
  building: Building2,
  'file-stack': FileStack,
  globe: Globe2,
}

type Props = {
  name: string
}

export function PremiumProductIcon({ name }: Props) {
  const Icon = ICONS[name] ?? Shield
  return (
    <span className="pj-product-icon" aria-hidden>
      <Icon strokeWidth={1.35} />
    </span>
  )
}
