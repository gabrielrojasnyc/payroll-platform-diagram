import {
  Shield,
  AlertTriangle,
  Database,
  GitBranch,
  Lock,
  CheckCircle2,
  Clock,
  Users,
  Settings,
  Eye,
  DollarSign,
  FileText,
  Calculator,
  TrendingUp,
  TrendingDown,
  Check,
  Minus,
  Sparkles,
  Zap,
  Target,
  Bot,
  ChevronRight,
  ChevronDown,
  Info,
  ArrowRight,
  Rocket,
  Building2,
  Maximize2,
  Filter,
  FileCheck,
  ArrowLeft,
  Moon,
  Sun,
  ShieldCheck,
} from "lucide-react"
import type { IconKey } from "./data/roadmap"
import type { ProcessMappingIconKey } from "./data/process-mapping"
import type { PayCalculationIconKey } from "./data/pay-calculation"

type AllIconKeys = IconKey | ProcessMappingIconKey | PayCalculationIconKey

const iconMap: Record<AllIconKeys, React.ComponentType<{ className?: string }>> = {
  // Roadmap icons
  shield: Shield,
  "alert-triangle": AlertTriangle,
  database: Database,
  "git-branch": GitBranch,
  lock: Lock,
  "check-circle-2": CheckCircle2,
  clock: Clock,
  users: Users,
  settings: Settings,
  eye: Eye,
  // Process mapping icons
  "dollar-sign": DollarSign,
  "file-text": FileText,
  calculator: Calculator,
  "shield-check": ShieldCheck,
  rocket: Rocket,
  // Pay calculation icons
  minus: Minus,
  "trending-down": TrendingDown,
  check: Check,
}

export function getIcon(iconKey: AllIconKeys, className?: string) {
  const Icon = iconMap[iconKey]
  if (!Icon) {
    console.warn(`Unknown icon key: ${iconKey}`)
    return null
  }
  return <Icon className={className} />
}

export { iconMap }

