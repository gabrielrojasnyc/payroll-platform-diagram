"use client"

import type { PayrollStep, ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"

function intersects(a: ProcessMappingLane[], b: ProcessMappingLane[]) {
  if (b.length === 0) return true
  return a.some((x) => b.includes(x))
}

function pickEdgeLane(lanes: ProcessMappingLane[]): ProcessMappingLane {
  if (lanes.includes("agents")) return "agents"
  if (lanes.includes("control")) return "control"
  return "data"
}

const laneStrokeClass: Record<ProcessMappingLane, string> = {
  data: "stroke-blue-500/70 dark:stroke-blue-400/70",
  control: "stroke-emerald-500/70 dark:stroke-emerald-400/70",
  agents: "stroke-orange-500/70 dark:stroke-orange-400/70",
}

const laneNodeClass: Record<ProcessMappingLane, string> = {
  data: "fill-blue-50 stroke-blue-200 text-blue-900 dark:fill-blue-900/30 dark:stroke-blue-800 dark:text-blue-100",
  control:
    "fill-emerald-50 stroke-emerald-200 text-emerald-900 dark:fill-emerald-900/30 dark:stroke-emerald-800 dark:text-emerald-100",
  agents:
    "fill-orange-50 stroke-orange-200 text-orange-900 dark:fill-orange-900/30 dark:stroke-orange-800 dark:text-orange-100",
}

function truncateLabel(s: string, max = 26) {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

export function ProcessMappingGraph({
  steps,
  selectedStepId,
  laneFilters,
}: {
  steps: PayrollStep[]
  selectedStepId: string | null
  laneFilters: ProcessMappingLane[]
}) {
  const selected = steps.find((s) => s.id === selectedStepId) ?? null

  if (!selected) {
    return <div className="text-sm text-muted-foreground">Select a step to see its graph.</div>
  }

  const includedMappings = selected.architecturePhases.filter((p) => intersects(p.lanes, laneFilters))

  const componentToLanes = new Map<string, Set<ProcessMappingLane>>()
  const agentTypes = new Set<string>()

  for (const m of includedMappings) {
    if (m.components?.length) {
      for (const c of m.components) {
        const set = componentToLanes.get(c) ?? new Set<ProcessMappingLane>()
        for (const l of m.lanes) set.add(l)
        componentToLanes.set(c, set)
      }
    }
    if (m.agentTypes?.length) {
      for (const a of m.agentTypes) agentTypes.add(a)
    }
  }

  const components = Array.from(componentToLanes.keys()).sort((a, b) => a.localeCompare(b))
  const agents = Array.from(agentTypes).sort((a, b) => a.localeCompare(b))

  // Deterministic, simple star layout in a fixed viewBox; scales to container.
  const W = 1000
  const H = 560
  const center = { x: 500, y: 280 }
  const leftX = 220
  const rightX = 780
  const topPad = 60
  const bottomPad = 60
  const laneLabelY = 30

  const leftCount = Math.max(components.length, 1)
  const rightCount = Math.max(agents.length, 1)
  const leftGap = (H - topPad - bottomPad) / leftCount
  const rightGap = (H - topPad - bottomPad) / rightCount

  const componentNodes = components.map((label, idx) => ({
    id: label,
    label,
    lanes: Array.from(componentToLanes.get(label) ?? []),
    x: leftX,
    y: topPad + idx * leftGap + leftGap / 2,
  }))

  const agentNodes = agents.map((label, idx) => ({
    id: label,
    label,
    x: rightX,
    y: topPad + idx * rightGap + rightGap / 2,
  }))

  const edges = [
    ...componentNodes.map((n) => ({
      from: center,
      to: { x: n.x + 120, y: n.y },
      lane: pickEdgeLane(n.lanes),
    })),
    ...agentNodes.map((n) => ({
      from: center,
      to: { x: n.x - 120, y: n.y },
      lane: "agents" as const,
    })),
  ]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Step graph</div>
        <div className="text-xs text-muted-foreground">
          {laneFilters.length ? `Filtered by lanes: ${laneFilters.join(", ")}` : "All lanes"}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-background overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[420px]">
          <text x={leftX} y={laneLabelY} textAnchor="middle" className="fill-muted-foreground text-[14px]">
            Components
          </text>
          <text x={rightX} y={laneLabelY} textAnchor="middle" className="fill-muted-foreground text-[14px]">
            Agent types
          </text>

          {/* Edges */}
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              className={cn("stroke-[2]", laneStrokeClass[e.lane])}
            />
          ))}

          {/* Center node */}
          <g>
            <rect
              x={center.x - 140}
              y={center.y - 34}
              width={280}
              height={68}
              rx={12}
              className="fill-foreground/5 stroke-border"
            />
            <text
              x={center.x}
              y={center.y - 4}
              textAnchor="middle"
              className="fill-foreground text-[16px] font-semibold"
            >
              {truncateLabel(selected.name, 34)}
            </text>
            <text
              x={center.x}
              y={center.y + 18}
              textAnchor="middle"
              className="fill-muted-foreground text-[12px]"
            >
              {truncateLabel(selected.description, 44)}
            </text>
          </g>

          {/* Component nodes */}
          {componentNodes.map((n) => {
            const lane = pickEdgeLane(n.lanes)
            return (
              <g key={n.id}>
                <rect
                  x={n.x - 160}
                  y={n.y - 18}
                  width={320}
                  height={36}
                  rx={10}
                  className={cn("stroke-[1.5]", laneNodeClass[lane])}
                />
                <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-current text-[12px]">
                  {truncateLabel(n.label)}
                </text>
              </g>
            )
          })}

          {/* Agent type nodes */}
          {agentNodes.map((n) => (
            <g key={n.id}>
              <rect
                x={n.x - 160}
                y={n.y - 18}
                width={320}
                height={36}
                rx={10}
                className={cn("stroke-[1.5]", laneNodeClass.agents)}
              />
              <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-current text-[12px]">
                {truncateLabel(n.label)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="text-xs text-muted-foreground">
        Tip: use the lane filters on the left to hide/show edge categories.
      </div>
    </div>
  )
}


