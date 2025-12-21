"use client"

import type { AgentCategory, AgentTool } from "@/lib/data/agents"
import type { ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"
import { Bot, Database, Lock, Search } from "lucide-react"

const laneMeta: Record<
  ProcessMappingLane,
  { label: string; Icon: typeof Database; className: string; activeClassName: string }
> = {
  data: {
    label: "Data",
    Icon: Database,
    className:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-800",
    activeClassName:
      "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500",
  },
  control: {
    label: "Control",
    Icon: Lock,
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800",
    activeClassName:
      "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500",
  },
  agents: {
    label: "Agents",
    Icon: Bot,
    className:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-800",
    activeClassName:
      "bg-orange-600 text-white border-orange-600 dark:bg-orange-500 dark:border-orange-500",
  },
}

export function AgentFilters({
  query,
  onChangeQuery,
  categories,
  selectedCategories,
  onToggleCategory,
  lanes,
  selectedLanes,
  onToggleLane,
  tools,
  selectedTools,
  onToggleTool,
  requiresApprovalOnly,
  onToggleRequiresApprovalOnly,
}: {
  query: string
  onChangeQuery: (q: string) => void
  categories: AgentCategory[]
  selectedCategories: AgentCategory[]
  onToggleCategory: (c: AgentCategory) => void
  lanes: ProcessMappingLane[]
  selectedLanes: ProcessMappingLane[]
  onToggleLane: (l: ProcessMappingLane) => void
  tools: AgentTool[]
  selectedTools: AgentTool[]
  onToggleTool: (t: AgentTool) => void
  requiresApprovalOnly: boolean
  onToggleRequiresApprovalOnly: () => void
}) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => onChangeQuery(e.target.value)}
          placeholder="Search agents, tools…"
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div>
        <div className="text-xs font-medium mb-2">Lane</div>
        <div className="flex flex-wrap gap-2">
          {lanes.map((lane) => {
            const active = selectedLanes.includes(lane)
            const { label, Icon, className, activeClassName } = laneMeta[lane]
            return (
              <button
                key={lane}
                onClick={() => onToggleLane(lane)}
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md border transition-colors",
                  active ? activeClassName : className,
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <div className="text-xs font-medium mb-2">Category</div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = selectedCategories.includes(c)
            return (
              <button
                key={c}
                onClick={() => onToggleCategory(c)}
                className={cn(
                  "text-xs px-2 py-1 rounded-md border transition-colors",
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background border-border hover:bg-muted/40",
                )}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <div className="text-xs font-medium mb-2">Tools</div>
        <div className="flex flex-wrap gap-2">
          {tools.map((t) => {
            const active = selectedTools.includes(t)
            return (
              <button
                key={t}
                onClick={() => onToggleTool(t)}
                className={cn(
                  "text-xs px-2 py-1 rounded-md border transition-colors",
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:bg-muted/40",
                )}
              >
                {t}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
        <div>
          <div className="text-sm font-medium">Requires approval</div>
          <div className="text-xs text-muted-foreground">Show only agents that require human approval.</div>
        </div>
        <button
          onClick={onToggleRequiresApprovalOnly}
          className={cn(
            "text-xs px-3 py-1.5 rounded-md border transition-colors",
            requiresApprovalOnly
              ? "bg-foreground text-background border-foreground"
              : "bg-background border-border hover:bg-muted/40",
          )}
        >
          {requiresApprovalOnly ? "On" : "Off"}
        </button>
      </div>
    </div>
  )
}


