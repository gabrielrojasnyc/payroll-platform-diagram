"use client"

import type { PayrollStep, ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"
import { Bot, Database, Lock } from "lucide-react"

const LANES: Array<{ lane: ProcessMappingLane; label: string; Icon: typeof Database }> = [
  { lane: "data", label: "Data", Icon: Database },
  { lane: "control", label: "Control", Icon: Lock },
  { lane: "agents", label: "Agents", Icon: Bot },
]

const phaseBadgeClass: Record<string, string> = {
  Foundation:
    "bg-slate-100 text-slate-900 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700",
  "Data Layer":
    "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-800",
  Orchestration:
    "bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-200 dark:border-cyan-800",
  Controls:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800",
  Agents:
    "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-800",
  "Safety & Governance":
    "bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800",
  Rollout:
    "bg-green-50 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200 dark:border-green-800",
}

function getBadgeClass(phase: string) {
  return (
    phaseBadgeClass[phase] ??
    "bg-muted text-foreground border-border dark:bg-muted/40 dark:text-foreground"
  )
}

export function ProcessMappingTimeline({
  steps,
  selectedStepId,
  selectedPhase,
  onSelectChip,
}: {
  steps: PayrollStep[]
  selectedStepId: string | null
  selectedPhase: string | null
  onSelectChip: (stepId: string, phase: string) => void
}) {
  const gridTemplateColumns = `160px repeat(${steps.length}, minmax(200px, 1fr))`

  return (
    <div className="overflow-auto rounded-lg border border-border">
      <div className="min-w-[860px]" style={{ display: "grid", gridTemplateColumns }}>
        {/* Header row */}
        <div className="sticky top-0 left-0 z-30 bg-background border-b border-border px-3 py-2 font-medium">
          Lane
        </div>
        {steps.map((s) => (
          <div
            key={s.id}
            className="sticky top-0 z-20 bg-background border-b border-border px-3 py-2"
          >
            <div className="text-sm font-medium">{s.name}</div>
            <div className="text-xs text-muted-foreground line-clamp-1">{s.description}</div>
          </div>
        ))}

        {LANES.map(({ lane, label, Icon }) => (
          <div key={lane} style={{ display: "contents" }}>
            <div className="sticky left-0 z-10 bg-background border-b border-border px-3 py-3">
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">{label}</span>
              </div>
            </div>

            {steps.map((s) => {
              const phasesForLane = s.architecturePhases
                .filter((p) => p.lanes.includes(lane))
                .map((p) => p.phase)

              return (
                <div key={`${lane}-${s.id}`} className="border-b border-border px-3 py-3">
                  {phasesForLane.length ? (
                    <div className="flex flex-wrap gap-2">
                      {phasesForLane.map((phase) => {
                        const active = selectedStepId === s.id && selectedPhase === phase
                        return (
                          <button
                            key={phase}
                            onClick={() => onSelectChip(s.id, phase)}
                            className={cn(
                              "text-xs px-2 py-1 rounded-md border transition-colors hover:opacity-90",
                              getBadgeClass(phase),
                              active ? "ring-2 ring-ring" : "",
                            )}
                          >
                            {phase}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}


