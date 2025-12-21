"use client"

import type { PayrollStep, ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"

const PHASE_ORDER = [
  "Foundation",
  "Data Layer",
  "Orchestration",
  "Controls",
  "Agents",
  "Safety & Governance",
  "Rollout",
] as const

const laneDotClass: Record<ProcessMappingLane, string> = {
  data: "bg-blue-600 dark:bg-blue-400",
  control: "bg-emerald-600 dark:bg-emerald-400",
  agents: "bg-orange-600 dark:bg-orange-400",
}

function uniquePhases(steps: PayrollStep[]) {
  const set = new Set<string>()
  for (const s of steps) for (const p of s.architecturePhases) set.add(p.phase)
  const known = PHASE_ORDER.filter((p) => set.has(p))
  const unknown = Array.from(set)
    .filter((p) => !PHASE_ORDER.includes(p as any))
    .sort((a, b) => a.localeCompare(b))
  return [...known, ...unknown]
}

export function ProcessMappingMatrix({
  steps,
  selectedStepId,
  selectedPhase,
  onSelectCell,
}: {
  steps: PayrollStep[]
  selectedStepId: string | null
  selectedPhase: string | null
  onSelectCell: (stepId: string, phase: string) => void
}) {
  const phases = uniquePhases(steps)

  return (
    <div className="overflow-auto rounded-lg border border-border">
      <table className="w-full text-sm border-separate border-spacing-0">
        <thead className="sticky top-0 z-10 bg-background">
          <tr>
            <th className="sticky left-0 z-20 text-left font-medium bg-background border-b border-border px-3 py-2 w-[260px]">
              Payroll step
            </th>
            {phases.map((phase) => (
              <th
                key={phase}
                className="text-left font-medium border-b border-border px-3 py-2 min-w-[180px]"
              >
                {phase}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {steps.map((step, rowIdx) => {
            const rowActive = step.id === selectedStepId
            return (
              <tr key={step.id} className={rowIdx % 2 === 0 ? "bg-muted/20" : "bg-background"}>
                <td
                  className={cn(
                    "sticky left-0 z-10 align-top border-b border-border px-3 py-3 bg-inherit",
                    rowActive ? "ring-1 ring-inset ring-primary" : "",
                  )}
                >
                  <div className="font-medium">{step.name}</div>
                  <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {step.description}
                  </div>
                </td>

                {phases.map((phase) => {
                  const mapping = step.architecturePhases.find((p) => p.phase === phase)
                  const cellActive = rowActive && selectedPhase === phase
                  return (
                    <td
                      key={phase}
                      className={cn(
                        "align-top border-b border-border px-3 py-3",
                        mapping ? "cursor-pointer hover:bg-muted/40" : "text-muted-foreground",
                        cellActive ? "ring-2 ring-inset ring-ring" : "",
                      )}
                      onClick={() => {
                        if (!mapping) return
                        onSelectCell(step.id, phase)
                      }}
                      role={mapping ? "button" : undefined}
                      tabIndex={mapping ? 0 : -1}
                      onKeyDown={(e) => {
                        if (!mapping) return
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          onSelectCell(step.id, phase)
                        }
                      }}
                    >
                      {mapping ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5">
                              {(["data", "control", "agents"] as const).map((lane) => (
                                <span
                                  key={lane}
                                  className={cn(
                                    "inline-block w-2.5 h-2.5 rounded-full",
                                    mapping.lanes.includes(lane) ? laneDotClass[lane] : "bg-muted",
                                  )}
                                  aria-label={lane}
                                  title={lane}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {mapping.steps.length} step{mapping.steps.length === 1 ? "" : "s"}
                            </span>
                          </div>

                          {mapping.agentTypes?.length ? (
                            <div className="text-xs">
                              <span className="text-muted-foreground">Agents:</span>{" "}
                              <span className="font-medium">{mapping.agentTypes.length}</span>
                            </div>
                          ) : null}

                          {mapping.components?.length ? (
                            <div className="text-xs">
                              <span className="text-muted-foreground">Components:</span>{" "}
                              <span className="font-medium">{mapping.components.length}</span>
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-xs">—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}


