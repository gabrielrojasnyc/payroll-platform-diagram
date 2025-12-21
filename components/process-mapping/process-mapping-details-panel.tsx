import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { agentsCatalog } from "@/lib/data/agents"
import type { PayrollStep, ProcessMappingLane } from "@/lib/data/process-mapping"
import { Bot, Database, Lock } from "lucide-react"
import { useEffect, useMemo, useRef } from "react"
import Link from "next/link"

const laneMeta: Record<
  ProcessMappingLane,
  { label: string; Icon: typeof Database; className: string }
> = {
  data: {
    label: "Data",
    Icon: Database,
    className:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-800",
  },
  control: {
    label: "Control",
    Icon: Lock,
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800",
  },
  agents: {
    label: "Agents",
    Icon: Bot,
    className:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-800",
  },
}

function getLaneSet(step: PayrollStep): Set<ProcessMappingLane> {
  const set = new Set<ProcessMappingLane>()
  for (const phase of step.architecturePhases) {
    for (const lane of phase.lanes) set.add(lane)
  }
  return set
}

export function ProcessMappingDetailsPanel({
  step,
  focusPhase,
  showExamples,
  onToggleExamples,
}: {
  step: PayrollStep | null
  focusPhase?: string | null
  showExamples: boolean
  onToggleExamples: () => void
}) {
  if (!step) {
    return (
      <Card className="h-full py-0 overflow-hidden">
        <CardHeader className="shrink-0">
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          <p className="text-sm text-muted-foreground">Select a payroll step to see details.</p>
        </CardContent>
      </Card>
    )
  }

  const laneSet = getLaneSet(step)
  const lanes = (["data", "control", "agents"] as const).filter((l) => laneSet.has(l))

  const agentTypesForStep = useMemo(() => {
    return agentsCatalog
      .filter((a) => a.runsOn.payrollStepIds.includes(step.id))
      .map((a) => a.id)
      .sort((a, b) => a.localeCompare(b))
  }, [step.id])

  const focusRef = useRef<HTMLDivElement | null>(null)
  const focusKey = useMemo(() => focusPhase ?? null, [focusPhase])

  useEffect(() => {
    if (!focusKey) return
    // Defer so layout is ready (especially when details panel is first mounted).
    const t = window.setTimeout(() => {
      focusRef.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    }, 0)
    return () => window.clearTimeout(t)
  }, [focusKey, step?.id])

  return (
    <Card className="h-full py-0 overflow-hidden">
      <CardHeader className="space-y-3 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base">{step.name}</CardTitle>
          <button
            onClick={onToggleExamples}
            className="text-xs px-3 py-1 rounded-md border border-border bg-background hover:bg-muted transition-colors"
          >
            {showExamples ? "Hide" : "Show"} examples
          </button>
        </div>
        <p className="text-sm text-muted-foreground">{step.description}</p>

        <div className="flex flex-wrap gap-2">
          {lanes.map((lane) => {
            const { label, Icon, className } = laneMeta[lane]
            return (
              <span
                key={lane}
                className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md border ${className}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </span>
            )
          })}
        </div>

        {agentTypesForStep.length ? (
          <div>
            <div className="text-xs font-medium">Agents involved</div>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {agentTypesForStep.map((t) => (
                <Link
                  key={t}
                  href={`/agents?q=${encodeURIComponent(t)}`}
                  className="text-[11px] px-2 py-0.5 rounded border border-border bg-muted/40 hover:bg-muted transition-colors"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-4 flex-1 overflow-auto">
        {showExamples && (
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <div className="text-xs font-medium mb-2">Real-world example</div>
            <div className="space-y-2">
              <div>
                <div className="text-[11px] text-muted-foreground">Scenario</div>
                <div className="text-xs">{step.realExample.scenario}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Input</div>
                <div className="text-xs">{step.realExample.input}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Process</div>
                <div className="text-xs">{step.realExample.process}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Output</div>
                <div className="text-xs">{step.realExample.output}</div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="text-xs font-medium">Architecture mapping</div>
          <div className="space-y-2">
            {step.architecturePhases.map((phase, idx) => (
              <div
                key={idx}
                ref={phase.phase === focusPhase ? focusRef : undefined}
                className={`rounded-lg border border-border bg-background p-3 ${
                  phase.phase === focusPhase ? "ring-2 ring-ring" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{phase.phase}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {phase.steps.join(" · ")}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {phase.lanes.map((lane) => {
                      const { label, Icon, className } = laneMeta[lane]
                      return (
                        <span
                          key={lane}
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border ${className}`}
                        >
                          <Icon className="w-3 h-3" />
                          {label}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div>
                    <div className="text-[11px] text-muted-foreground">How it helps</div>
                    <div className="text-xs">{phase.howItHelps}</div>
                  </div>

                  {showExamples && (
                    <div>
                      <div className="text-[11px] text-muted-foreground">Concrete example</div>
                      <div className="text-xs">{phase.example}</div>
                    </div>
                  )}

                  {phase.agentTypes?.length ? (
                    <div>
                      <div className="text-[11px] text-muted-foreground">Agent types</div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {phase.agentTypes.map((t) => (
                          <Link
                            key={t}
                            href={`/agents?q=${encodeURIComponent(t)}`}
                            className="text-[11px] px-2 py-0.5 rounded border border-border bg-muted/40"
                          >
                            {t}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


