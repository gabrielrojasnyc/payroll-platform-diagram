import Link from "next/link"
import { ThemeToggle } from "./theme-toggle"

interface HeaderProps {
  breadcrumb?: React.ReactNode
  title: string
  description?: string
  actions?: React.ReactNode
}

export function Header({ breadcrumb, title, description, actions }: HeaderProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            {breadcrumb && <div className="mb-2">{breadcrumb}</div>}
            <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h1>
            {description && <p className="text-gray-600 dark:text-gray-400">{description}</p>}
          </div>
          <div className="flex items-center gap-3">
            {actions}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>
  )
}

