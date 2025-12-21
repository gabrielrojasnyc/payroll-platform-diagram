"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AgentSpec } from "@/lib/data/agents"
import type { ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"
import { ExternalLink } from "lucide-react"

const laneChip: Record<ProcessMappingLane, string> = {
  data: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-800",
  control:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800",
  agents:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-800",
}

export function AgentCard({
  agent,
  stepNameById,
}: {
  agent: AgentSpec
  stepNameById: Record<string, string>
}) {
  const anchorHref = `/agents#${agent.id}`
  const allTools = [...agent.tools.required, ...(agent.tools.optional ?? [])]

  return (
    <div id={agent.id} className="scroll-mt-24">
      <Card className="py-0 overflow-hidden">
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base truncate">{agent.name}</CardTitle>
              <div className="text-xs text-muted-foreground mt-1">{agent.category}</div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={anchorHref}
                className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-muted/40 transition-colors"
              >
                Link
              </Link>
              <a
                href={anchorHref}
                className="p-2 rounded-md border border-border hover:bg-muted/40 transition-colors"
                aria-label="Copy link"
                title="Copy/share link"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </a>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">{agent.summary}</p>

          <div className="flex flex-wrap gap-2">
            {agent.runsOn.lanes.map((lane) => (
              <span key={lane} className={cn("text-xs px-2 py-1 rounded-md border", laneChip[lane])}>
                {lane}
              </span>
            ))}
            {agent.guardrails.requiresApproval ? (
              <span className="text-xs px-2 py-1 rounded-md border border-border bg-muted/40">approval required</span>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pb-6">
          <div>
            <div className="text-xs font-medium mb-2">Responsibilities</div>
            <ul className="space-y-1.5">
              {agent.responsibilities.map((r) => (
                <li key={r} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="mt-2 w-1 h-1 rounded-full bg-muted-foreground/60 flex-shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-background p-3">
              <div className="text-xs font-medium mb-2">Runs on</div>
              <div className="space-y-1">
                {agent.runsOn.payrollStepIds.map((sid) => (
                  <div key={sid} className="text-sm">
                    <Link
                      href={`/process-mapping?step=${encodeURIComponent(sid)}`}
                      className="text-primary hover:underline"
                    >
                      {stepNameById[sid] ?? sid}
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-3">
              <div className="text-xs font-medium mb-2">Tools</div>
              <div className="space-y-2">
                <div>
                  <div className="text-[11px] text-muted-foreground">Required</div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {agent.tools.required.map((t) => (
                      <span key={t} className="text-[11px] px-2 py-0.5 rounded border border-border bg-muted/40">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                {agent.tools.optional?.length ? (
                  <div>
                    <div className="text-[11px] text-muted-foreground">Optional</div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {agent.tools.optional.map((t) => (
                        <span key={t} className="text-[11px] px-2 py-0.5 rounded border border-border bg-background">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
                {/* keep a compact one-line summary for fast scanning */}
                <div className="text-[11px] text-muted-foreground">
                  Total tools: <span className="font-medium text-foreground">{allTools.length}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/20 p-3">
            <div className="text-xs font-medium mb-2">Guardrails</div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">PII:</span> {agent.guardrails.piiHandling}
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Audit logging:</span>{" "}
                {agent.guardrails.auditLogging ? "required" : "not required"}
              </div>
            </div>
            <div className="mt-2">
              <div className="text-[11px] text-muted-foreground">Evals</div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {agent.guardrails.evals.map((e) => (
                  <span key={e} className="text-[11px] px-2 py-0.5 rounded border border-border bg-background">
                    {e}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <details className="rounded-lg border border-border bg-background p-3">
            <summary className="cursor-pointer text-sm font-medium">Failure modes & outputs</summary>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div>
                <div className="text-xs font-medium mb-2">Failure modes</div>
                <ul className="space-y-1.5">
                  {agent.failureModes.map((f) => (
                    <li key={f} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="mt-2 w-1 h-1 rounded-full bg-muted-foreground/60 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-medium mb-2">Outputs</div>
                <div className="flex flex-wrap gap-1.5">
                  {agent.outputs.map((o) => (
                    <span key={o} className="text-[11px] px-2 py-0.5 rounded border border-border bg-muted/40">
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </details>
        </CardContent>
      </Card>
    </div>
  )
}


