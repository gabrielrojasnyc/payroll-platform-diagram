"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { PayrollStep, ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"
import { Bot, Database, Lock, Search } from "lucide-react"
import { ProcessMappingDetailsPanel } from "./process-mapping-details-panel"

export type ProcessMappingViewMode = "matrix" | "timeline" | "graph"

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

function stepMatchesLane(step: PayrollStep, lane: ProcessMappingLane) {
  return step.architecturePhases.some((p) => p.lanes.includes(lane))
}

function stepLaneSummary(step: PayrollStep): ProcessMappingLane[] {
  const set = new Set<ProcessMappingLane>()
  for (const phase of step.architecturePhases) for (const lane of phase.lanes) set.add(lane)
  return (["data", "control", "agents"] as const).filter((l) => set.has(l))
}

export function ProcessMappingLayout({
  steps,
  selectedStepId,
  onSelectStep,
  selectedPhase,
  query,
  onChangeQuery,
  laneFilters,
  onToggleLane,
  viewMode,
  onChangeViewMode,
  showExamples,
  onToggleExamples,
  children,
}: {
  steps: PayrollStep[]
  selectedStepId: string | null
  onSelectStep: (id: string) => void
  selectedPhase?: string | null
  query: string
  onChangeQuery: (q: string) => void
  laneFilters: ProcessMappingLane[]
  onToggleLane: (lane: ProcessMappingLane) => void
  viewMode: ProcessMappingViewMode
  onChangeViewMode: (m: ProcessMappingViewMode) => void
  showExamples: boolean
  onToggleExamples: () => void
  /**
   * Main visualization surface. Typically renders matrix/timeline/graph based on viewMode.
   */
  children: React.ReactNode
}) {
  const filteredSteps = useMemo(() => {
    const q = query.trim().toLowerCase()
    return steps.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.architecturePhases.some((p) => p.phase.toLowerCase().includes(q))
      const matchesLane =
        laneFilters.length === 0 || laneFilters.some((lane) => stepMatchesLane(s, lane))
      return matchesQuery && matchesLane
    })
  }, [steps, query, laneFilters])

  const selectedStep = useMemo(
    () => steps.find((s) => s.id === selectedStepId) ?? null,
    [steps, selectedStepId],
  )

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid gap-4 lg:gap-6 lg:grid-cols-[320px_1fr] xl:grid-cols-[320px_1fr_360px]">
        {/* Left: Step list */}
        <Card className="h-fit xl:sticky xl:top-6">
          <CardHeader className="space-y-3">
            <CardTitle className="text-base">Payroll steps</CardTitle>

            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => onChangeQuery(e.target.value)}
                placeholder="Search steps, phases…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(laneMeta) as ProcessMappingLane[]).map((lane) => {
                const active = laneFilters.includes(lane)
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
          </CardHeader>

          <CardContent className="space-y-1">
            {filteredSteps.map((step) => {
              const active = step.id === selectedStepId
              const lanes = stepLaneSummary(step)
              return (
                <button
                  key={step.id}
                  onClick={() => onSelectStep(step.id)}
                  className={cn(
                    "w-full text-left rounded-lg px-3 py-3 border transition-colors",
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background hover:bg-muted/40",
                  )}
                >
                  <div className="text-sm font-medium">{step.name}</div>
                  <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {step.description}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {lanes.map((lane) => {
                      const { label, className } = laneMeta[lane]
                      return (
                        <span
                          key={lane}
                          className={cn("text-[11px] px-2 py-0.5 rounded border", className)}
                        >
                          {label}
                        </span>
                      )
                    })}
                  </div>
                </button>
              )
            })}
            {filteredSteps.length === 0 ? (
              <div className="text-sm text-muted-foreground py-6 text-center">
                No steps match your filters.
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Center: Visualization surface */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Mapping view</CardTitle>
                <div className="flex items-center gap-2">
                  {(["matrix", "timeline", "graph"] as ProcessMappingViewMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => onChangeViewMode(m)}
                      className={cn(
                        "text-xs px-3 py-1.5 rounded-md border transition-colors capitalize",
                        viewMode === m
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background border-border hover:bg-muted/40",
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Select a step on the left, then explore where lanes (Data/Control/Agents) participate.
              </p>
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>

          {/* On smaller screens, show details below */}
          <div className="xl:hidden">
            <ProcessMappingDetailsPanel
              step={selectedStep}
              focusPhase={selectedPhase ?? null}
              showExamples={showExamples}
              onToggleExamples={onToggleExamples}
            />
          </div>
        </div>

        {/* Right: Details panel (desktop) */}
        <div className="hidden xl:block xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)]">
          <ProcessMappingDetailsPanel
            step={selectedStep}
            focusPhase={selectedPhase ?? null}
            showExamples={showExamples}
            onToggleExamples={onToggleExamples}
          />
        </div>
      </div>
    </div>
  )
}


