"use client"

import { useMemo, useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { Maximize2, X, Plus, Minus, RotateCcw } from "lucide-react"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { architectureEntities, architectureRelationships } from "@/lib/data/architecture"
import type { ArchitectureEntity, ArchitectureRelationship, ArchitectureEdgeType, ArchitectureDomain } from "@/lib/data/architecture"
import type { ProcessMappingLane } from "@/lib/data/process-mapping"
import { cn } from "@/lib/utils"

const domainLabel: Record<ArchitectureDomain, string> = {
  eks: "EKS",
  agentcore: "AgentCore",
  bedrock: "Bedrock",
  memory: "Memory",
  tools: "Tools",
  observability: "Evals/Tracing",
}

const lanePillClass: Record<ProcessMappingLane, string> = {
  data: "bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-900/30 dark:text-blue-100 dark:border-blue-800",
  control:
    "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-100 dark:border-emerald-800",
  agents:
    "bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-900/30 dark:text-orange-100 dark:border-orange-800",
}

const edgeStrokeClass: Record<ArchitectureEdgeType, string> = {
  data: "stroke-blue-500/70 dark:stroke-blue-400/70",
  control: "stroke-emerald-500/70 dark:stroke-emerald-400/70",
  tool: "stroke-orange-500/70 dark:stroke-orange-400/70",
  memory: "stroke-purple-500/70 dark:stroke-purple-400/70",
  telemetry: "stroke-slate-500/60 dark:stroke-slate-300/60",
}

function truncate(s: string, max = 24) {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

function intersects(a: ProcessMappingLane[], b: ProcessMappingLane[]) {
  if (!b.length) return true
  return a.some((x) => b.includes(x))
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr))
}

function computeDomainOrder(entities: ArchitectureEntity[]) {
  const domains = uniq(entities.map((e) => e.domain))
  const preferred: ArchitectureDomain[] = ["eks", "agentcore", "bedrock", "memory", "tools", "observability"]
  return preferred.filter((d) => domains.includes(d))
}

function computePositions(entities: ArchitectureEntity[]) {
  const W = 1200
  const H = 740
  const leftPad = 90
  const rightPad = 90
  const topPad = 80
  const bottomPad = 60

  const domains = computeDomainOrder(entities)
  const colCount = Math.max(domains.length, 1)
  const colGap = (W - leftPad - rightPad) / colCount
  const xByDomain = new Map<ArchitectureDomain, number>()

  for (let i = 0; i < domains.length; i++) {
    xByDomain.set(domains[i], leftPad + i * colGap + colGap / 2)
  }

  const byDomain = new Map<ArchitectureDomain, ArchitectureEntity[]>()
  for (const e of entities) {
    const list = byDomain.get(e.domain) ?? []
    list.push(e)
    byDomain.set(e.domain, list)
  }
  // Prefer a readable “flow” ordering over alphabetical ordering.
  const rank: Record<string, number> = {
    // EKS
    user: 10,
    ui: 20,
    ingress: 30,
    api: 40,
    orchestrator: 50,
    // AgentCore
    "agentcore-runtime": 60,
    "agentcore-memory": 70,
    "agentcore-gateway": 80,
    // Bedrock
    "bedrock-converse": 90,
    "model-router": 100,
    nova: 110,
    claude: 120,
    // Memory
    "bedrock-memory": 130,
    // Tools
    "mcp-tools": 140,
    "internal-apis": 150,
    "external-saas": 160,
    // Evals/Tracing
    traces: 170,
    evals: 180,
    "quality-gate": 190,
  }

  for (const [d, list] of byDomain.entries()) {
    list.sort((a, b) => {
      const ra = rank[a.id] ?? 999
      const rb = rank[b.id] ?? 999
      if (ra !== rb) return ra - rb
      return a.label.localeCompare(b.label)
    })
    byDomain.set(d, list)
  }

  const pos = new Map<string, { x: number; y: number }>()
  for (const d of domains) {
    const list = byDomain.get(d) ?? []
    const count = Math.max(list.length, 1)
    const gap = (H - topPad - bottomPad) / count
    for (let i = 0; i < list.length; i++) {
      pos.set(list[i].id, { x: xByDomain.get(d) ?? 0, y: topPad + i * gap + gap / 2 })
    }
  }

  return { W, H, domains, pos }
}

function entityById(entities: ArchitectureEntity[], id: string) {
  return entities.find((e) => e.id === id) ?? null
}

function relatedEdges(edges: ArchitectureRelationship[], entityId: string) {
  return edges.filter((e) => e.from === entityId || e.to === entityId)
}

interface DiagramSvgProps {
  W: number
  H: number
  domains: ArchitectureDomain[]
  pos: Map<string, { x: number; y: number }>
  filteredEntities: ArchitectureEntity[]
  filteredEdges: ArchitectureRelationship[]
  selectedEntityId: string | null
  showEdgeLabels: boolean
  showAllLabels: boolean
  onNodeClick: (id: string) => void
  transform?: string
  svgRef?: React.RefObject<SVGSVGElement | null>
  onWheel?: (e: React.WheelEvent<SVGSVGElement>) => void
  onMouseDown?: (e: React.MouseEvent<SVGSVGElement>) => void
  onMouseMove?: (e: React.MouseEvent<SVGSVGElement>) => void
  onMouseUp?: () => void
  onMouseLeave?: () => void
  onTouchStart?: (e: React.TouchEvent<SVGSVGElement>) => void
  onTouchMove?: (e: React.TouchEvent<SVGSVGElement>) => void
  onTouchEnd?: () => void
}

function DiagramSvg({
  W,
  H,
  domains,
  pos,
  filteredEntities,
  filteredEdges,
  selectedEntityId,
  showEdgeLabels,
  showAllLabels,
  onNodeClick,
  transform,
  svgRef,
  onWheel,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
}: DiagramSvgProps) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full"
      ref={svgRef}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <g transform={transform || ""}>
        {/* Column headers */}
        {domains.map((d) => {
          const x = pos.get(filteredEntities.find((e) => e.domain === d)?.id ?? "")?.x
          const headerX = x ?? 0
          return (
            <text
              key={d}
              x={headerX}
              y={28}
              textAnchor="middle"
              className="fill-muted-foreground text-[14px]"
            >
              {domainLabel[d]}
            </text>
          )
        })}

        {/* Edges */}
        {filteredEdges.map((e, i) => {
          const from = pos.get(e.from)
          const to = pos.get(e.to)
          if (!from || !to) return null

          const midX = (from.x + to.x) / 2
          const midY = (from.y + to.y) / 2
          const isSelected = selectedEntityId === e.from || selectedEntityId === e.to

          return (
            <g key={i}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                className={cn("stroke-[2]", edgeStrokeClass[e.type])}
                opacity={isSelected ? 0.9 : 0.55}
              />
              {showEdgeLabels && (showAllLabels || isSelected) && (
                <g opacity={isSelected ? 1 : 0.92}>
                  <rect
                    x={midX - 52}
                    y={midY - 10}
                    width={104}
                    height={20}
                    rx={6}
                    className="fill-background/90 stroke-border"
                  />
                  <text
                    x={midX}
                    y={midY + 5}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[10px] font-medium"
                    style={{ userSelect: "none" }}
                  >
                    {truncate(e.label, 18)}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* Nodes */}
        {filteredEntities.map((n) => {
          const p = pos.get(n.id)
          if (!p) return null
          const active = selectedEntityId === n.id

          return (
            <g key={n.id} onClick={() => onNodeClick(n.id)} style={{ cursor: "pointer" }}>
              <rect
                x={p.x - 95}
                y={p.y - 18}
                width={190}
                height={36}
                rx={10}
                className={cn(
                  "stroke-[1.5] fill-background",
                  active ? "stroke-foreground/60" : "stroke-border",
                )}
              />
              <text
                x={p.x}
                y={p.y + 5}
                textAnchor="middle"
                className={cn("text-[12px] font-medium", active ? "fill-foreground" : "fill-muted-foreground")}
                style={{ userSelect: "none" }}
              >
                {truncate(n.label, 22)}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function ArchitectureClient() {
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>("orchestrator")
  const [laneFilters, setLaneFilters] = useState<ProcessMappingLane[]>([])
  const [showEdgeLabels, setShowEdgeLabels] = useState(false)
  const [showAllLabels, setShowAllLabels] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [zoom, setZoom] = useState({ scale: 1, tx: 0, ty: 0 })
  const [isSpaceDown, setIsSpaceDown] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, tx: 0, ty: 0 })
  const svgRef = useRef<SVGSVGElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const toggleLane = (lane: ProcessMappingLane) => {
    setLaneFilters((prev) => (prev.includes(lane) ? prev.filter((l) => l !== lane) : [...prev, lane]))
  }

  const filteredEntities = useMemo(() => {
    if (!laneFilters.length) return architectureEntities
    return architectureEntities.filter((e) => intersects(e.lanes, laneFilters))
  }, [laneFilters])

  const filteredEntityIds = useMemo(() => new Set(filteredEntities.map((e) => e.id)), [filteredEntities])

  const filteredEdges = useMemo(() => {
    return architectureRelationships.filter((r) => filteredEntityIds.has(r.from) && filteredEntityIds.has(r.to))
  }, [filteredEntityIds])

  const { W, H, domains, pos } = useMemo(() => computePositions(filteredEntities), [filteredEntities])

  const selectedEntity = useMemo(
    () => (selectedEntityId ? entityById(filteredEntities, selectedEntityId) : null),
    [filteredEntities, selectedEntityId],
  )

  const selectedEdges = useMemo(
    () => (selectedEntity ? relatedEdges(filteredEdges, selectedEntity.id) : []),
    [filteredEdges, selectedEntity],
  )

  // Reset zoom when closing expanded view
  useEffect(() => {
    if (!isExpanded) {
      setZoom({ scale: 1, tx: 0, ty: 0 })
    }
  }, [isExpanded])

  // Lock body scroll when expanded
  useEffect(() => {
    if (isExpanded) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isExpanded])

  // Handle Esc key to close
  useEffect(() => {
    if (!isExpanded) return
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExpanded(false)
      }
    }
    window.addEventListener("keydown", handleEsc)
    return () => window.removeEventListener("keydown", handleEsc)
  }, [isExpanded])

  // Handle Space key for panning
  useEffect(() => {
    if (!isExpanded) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault()
        setIsSpaceDown(true)
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault()
        setIsSpaceDown(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [isExpanded])

  // Zoom handler (wheel/trackpad)
  const handleWheel = useCallback(
    (e: React.WheelEvent<SVGSVGElement>) => {
      if (!isExpanded || !svgRef.current) return

      e.preventDefault()
      const svg = svgRef.current
      const rect = svg.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      // Convert mouse position to SVG coordinates
      const svgX = (mouseX / rect.width) * W
      const svgY = (mouseY / rect.height) * H

      const delta = e.deltaY > 0 ? 0.9 : 1.1
      const newScale = Math.max(0.5, Math.min(3, zoom.scale * delta))

      // Zoom around mouse position
      const newTx = svgX - (svgX - zoom.tx) * (newScale / zoom.scale)
      const newTy = svgY - (svgY - zoom.ty) * (newScale / zoom.scale)

      setZoom({ scale: newScale, tx: newTx, ty: newTy })
    },
    [isExpanded, zoom, W, H],
  )

  // Pan handler (drag) - only when Space is held
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!isExpanded || !isSpaceDown) return
      e.preventDefault()
      setIsDragging(true)
      setDragStart({ x: e.clientX, y: e.clientY, tx: zoom.tx, ty: zoom.ty })
    },
    [isExpanded, isSpaceDown, zoom],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!isExpanded || !isDragging) return
      e.preventDefault()
      const deltaX = e.clientX - dragStart.x
      const deltaY = e.clientY - dragStart.y
      setZoom({
        scale: zoom.scale,
        tx: dragStart.tx + deltaX,
        ty: dragStart.ty + deltaY,
      })
    },
    [isExpanded, isDragging, zoom.scale, dragStart],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Touch pan handler
  const handleTouchStart = useCallback(
    (e: React.TouchEvent<SVGSVGElement>) => {
      if (!isExpanded || e.touches.length !== 1) return
      e.preventDefault()
      const touch = e.touches[0]
      setIsDragging(true)
      setDragStart({ x: touch.clientX, y: touch.clientY, tx: zoom.tx, ty: zoom.ty })
    },
    [isExpanded, zoom],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<SVGSVGElement>) => {
      if (!isExpanded || !isDragging || e.touches.length !== 1) return
      e.preventDefault()
      const touch = e.touches[0]
      const deltaX = touch.clientX - dragStart.x
      const deltaY = touch.clientY - dragStart.y
      setZoom({
        scale: zoom.scale,
        tx: dragStart.tx + deltaX,
        ty: dragStart.ty + deltaY,
      })
    },
    [isExpanded, isDragging, zoom.scale, dragStart],
  )

  const handleZoomIn = useCallback(() => {
    setZoom((z) => ({ ...z, scale: Math.min(3, z.scale * 1.2) }))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom((z) => ({ ...z, scale: Math.max(0.5, z.scale / 1.2) }))
  }, [])

  const handleResetZoom = useCallback(() => {
    setZoom({ scale: 1, tx: 0, ty: 0 })
  }, [])

  const transformString = `translate(${zoom.tx}, ${zoom.ty}) scale(${zoom.scale})`

  return (
    <div className="min-h-screen bg-background">
      <Header
        breadcrumb={
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-block">
            ← Back to Roadmap
          </Link>
        }
        title="Architecture: EKS + Bedrock AgentCore + Bedrock (Nova + Claude)"
        description="Reference architecture diagram + ontology showing Runtime/Memory/Gateway, hybrid tool calling, and eval/trace-driven automated reasoning."
        actions={
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Edge labels</span>
            <button
              onClick={() => setShowEdgeLabels((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
            >
              {showEdgeLabels ? "On" : "Off"}
            </button>
            <span className="text-xs text-muted-foreground">Mode</span>
            <button
              onClick={() => setShowAllLabels((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
              title="When enabled, show labels for all edges. Otherwise, labels only appear for the selected node."
            >
              {showAllLabels ? "All" : "Selected"}
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lane filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-2">
              {(["data", "control", "agents"] as const).map((lane) => {
                const active = laneFilters.includes(lane)
                return (
                  <button
                    key={lane}
                    onClick={() => toggleLane(lane)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors",
                      active ? lanePillClass[lane] : "bg-background text-muted-foreground border-border hover:bg-muted/40",
                    )}
                  >
                    {lane.toUpperCase()}
                  </button>
                )
              })}
              <button
                onClick={() => setLaneFilters([])}
                className="px-3 py-1.5 rounded-lg border text-xs font-medium bg-background text-muted-foreground border-border hover:bg-muted/40 transition-colors"
              >
                Clear
              </button>
              <div className="ml-auto text-xs text-muted-foreground">
                Showing <span className="font-medium text-foreground">{filteredEntities.length}</span> entities •{" "}
                <span className="font-medium text-foreground">{filteredEdges.length}</span> relationships
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-base">Architecture diagram (logical)</CardTitle>
              <button
                onClick={() => setIsExpanded(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors text-xs font-medium"
                title="Expand diagram to fullscreen"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Expand
              </button>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border bg-background overflow-hidden">
                <div className="w-full h-[520px]">
                  <DiagramSvg
                    W={W}
                    H={H}
                    domains={domains}
                    pos={pos}
                    filteredEntities={filteredEntities}
                    filteredEdges={filteredEdges}
                    selectedEntityId={selectedEntityId}
                    showEdgeLabels={showEdgeLabels}
                    showAllLabels={showAllLabels}
                    onNodeClick={setSelectedEntityId}
                  />
                </div>
              </div>

              <div className="mt-3 text-xs text-muted-foreground">
                Tip: click a node to highlight its neighborhood. For readability, edge labels show{" "}
                <span className="font-medium text-foreground">only for the selected node</span> by default (toggle
                "Mode: All" to label everything).
              </div>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Ontology details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedEntity ? (
                <>
                  <div>
                    <div className="text-sm font-semibold">{selectedEntity.label}</div>
                    <div className="text-xs text-muted-foreground mt-1">{selectedEntity.description}</div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="text-[11px] px-2 py-1 rounded-md border border-border bg-muted/20">
                      Domain: <span className="font-medium text-foreground">{domainLabel[selectedEntity.domain]}</span>
                    </span>
                    {selectedEntity.lanes.map((l) => (
                      <span
                        key={l}
                        className={cn("text-[11px] px-2 py-1 rounded-md border font-medium", lanePillClass[l])}
                      >
                        {l.toUpperCase()}
                      </span>
                    ))}
                  </div>

                  {selectedEntity.attributes && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-foreground">Attributes</div>
                      <div className="space-y-1">
                        {Object.entries(selectedEntity.attributes).map(([k, v]) => (
                          <div key={k} className="text-xs flex justify-between gap-3">
                            <span className="text-muted-foreground">{k}</span>
                            <span className="text-foreground font-medium text-right">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-foreground">
                      Relationships <span className="text-muted-foreground">({selectedEdges.length})</span>
                    </div>
                    <div className="space-y-2 max-h-[260px] overflow-auto pr-1">
                      {selectedEdges.map((e, idx) => {
                        const otherId = e.from === selectedEntity.id ? e.to : e.from
                        const other = entityById(filteredEntities, otherId)
                        if (!other) return null
                        const direction = e.from === selectedEntity.id ? "→" : "←"
                        return (
                          <button
                            key={idx}
                            onClick={() => setSelectedEntityId(other.id)}
                            className="w-full text-left rounded-lg border border-border bg-background hover:bg-muted/30 transition-colors px-3 py-2"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="text-xs font-medium text-foreground truncate">{other.label}</div>
                              <div className="text-[10px] text-muted-foreground whitespace-nowrap">
                                {direction} {e.label}
                              </div>
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-1">
                              {domainLabel[other.domain]} • {e.type}
                            </div>
                          </button>
                        )
                      })}
                      {!selectedEdges.length && (
                        <div className="text-xs text-muted-foreground">No relationships for this entity.</div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-sm text-muted-foreground">Select a node to see details.</div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">How “automated reasoning” is modeled here</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <div>
              - <span className="font-medium text-foreground">Trace + eval driven</span>: traces flow into evals, which
              drive a quality gate (block/allow) and improve routing over time.
            </div>
            <div>
              - <span className="font-medium text-foreground">Hybrid tools</span>: agents prefer Gateway/MCP tools, but
              some internal APIs can be called directly when needed.
            </div>
            <div>
              - <span className="font-medium text-foreground">Memory clarity</span>: the ontology includes both
              AgentCore Memory and Bedrock Memory as separate nodes so the relationship can be made explicit.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fullscreen overlay */}
      {isExpanded && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === overlayRef.current) {
              setIsExpanded(false)
            }
          }}
        >
          <div className="absolute inset-0 flex flex-col">
            {/* Header with controls */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold">Architecture diagram (logical)</h2>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Wheel to zoom</span>
                  <span>•</span>
                  <span>Space+drag to pan</span>
                </div>
                <div className="flex items-center gap-1 border border-border rounded-md overflow-hidden">
                  <button
                    onClick={handleZoomOut}
                    className="p-2 hover:bg-muted/40 transition-colors"
                    title="Zoom out"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleResetZoom}
                    className="p-2 hover:bg-muted/40 transition-colors border-x border-border"
                    title="Reset zoom"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleZoomIn}
                    className="p-2 hover:bg-muted/40 transition-colors"
                    title="Zoom in"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-2 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Diagram area */}
            <div className="flex-1 overflow-hidden relative">
              <div className="absolute inset-0 p-8">
                <div
                  className="w-full h-full rounded-lg border border-border bg-background overflow-hidden"
                  style={{
                    cursor: isDragging ? "grabbing" : isSpaceDown ? "grab" : "default",
                  }}
                >
                  <DiagramSvg
                    W={W}
                    H={H}
                    domains={domains}
                    pos={pos}
                    filteredEntities={filteredEntities}
                    filteredEdges={filteredEdges}
                    selectedEntityId={selectedEntityId}
                    showEdgeLabels={showEdgeLabels}
                    showAllLabels={showAllLabels}
                    onNodeClick={setSelectedEntityId}
                    transform={transformString}
                    svgRef={svgRef}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleMouseUp}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


