"use client"

import { useState } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { payrollToArchitectureMapping } from "@/lib/data/process-mapping"
import type { ProcessMappingLane } from "@/lib/data/process-mapping"
import { ProcessMappingLayout, type ProcessMappingViewMode } from "./process-mapping-layout"
import { ProcessMappingMatrix } from "./process-mapping-matrix"
import { ProcessMappingTimeline } from "./process-mapping-timeline"
import { ProcessMappingGraph } from "./process-mapping-graph"
import { Card } from "@/components/ui/card"
import { useSearchParams } from "next/navigation"
import { useEffect } from "react"

export function ProcessMappingClient() {
  const steps = payrollToArchitectureMapping

  const [selectedStepId, setSelectedStepId] = useState<string | null>(steps[0]?.id ?? null)
  const [selectedPhase, setSelectedPhase] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ProcessMappingViewMode>("matrix")
  const [query, setQuery] = useState("")
  const [laneFilters, setLaneFilters] = useState<ProcessMappingLane[]>([])
  const [showExamples, setShowExamples] = useState(true)
  const searchParams = useSearchParams()

  useEffect(() => {
    const stepFromUrl = searchParams.get("step")
    if (!stepFromUrl) return
    const exists = steps.some((s) => s.id === stepFromUrl)
    if (!exists) return
    setSelectedStepId(stepFromUrl)
    setSelectedPhase(null)
    setViewMode("matrix")
  }, [searchParams, steps])

  const toggleLane = (lane: ProcessMappingLane) => {
    setLaneFilters((prev) => (prev.includes(lane) ? prev.filter((l) => l !== lane) : [...prev, lane]))
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        breadcrumb={
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-block"
          >
            ← Back to Architecture Roadmap
          </Link>
        }
        title="Payroll Process → Architecture Mapping"
        description="Showcase how Data, Control, and Agent types participate across each payroll run step."
        actions={
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/agents"
              className="text-xs px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
            >
              Agent Catalog
            </Link>
            <span className="text-xs text-muted-foreground">Examples</span>
            <button
              onClick={() => setShowExamples((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
            >
              {showExamples ? "On" : "Off"}
            </button>
          </div>
        }
      />

      <ProcessMappingLayout
        steps={steps}
        selectedStepId={selectedStepId}
        onSelectStep={(id) => setSelectedStepId(id)}
        selectedPhase={selectedPhase}
        query={query}
        onChangeQuery={setQuery}
        laneFilters={laneFilters}
        onToggleLane={toggleLane}
        viewMode={viewMode}
        onChangeViewMode={(m) => {
          setViewMode(m)
          setSelectedPhase(null)
        }}
        showExamples={showExamples}
        onToggleExamples={() => setShowExamples((v) => !v)}
      >
        {/* Visualization surface: implemented in follow-up todos */}
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-background p-3">
              <div className="text-xl font-semibold">{steps.length}</div>
              <div className="text-xs text-muted-foreground">Payroll steps</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <div className="text-xl font-semibold">16</div>
              <div className="text-xs text-muted-foreground">Architecture components</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <div className="text-xl font-semibold">7</div>
              <div className="text-xs text-muted-foreground">Technical phases</div>
            </div>
          </div>

          {viewMode === "matrix" ? (
            <ProcessMappingMatrix
              steps={steps}
              selectedStepId={selectedStepId}
              selectedPhase={selectedPhase}
              onSelectCell={(stepId, phase) => {
                setSelectedStepId(stepId)
                setSelectedPhase(phase)
              }}
            />
          ) : viewMode === "timeline" ? (
            <ProcessMappingTimeline
              steps={steps}
              selectedStepId={selectedStepId}
              selectedPhase={selectedPhase}
              onSelectChip={(stepId, phase) => {
                setSelectedStepId(stepId)
                setSelectedPhase(phase)
              }}
            />
          ) : viewMode === "graph" ? (
            <ProcessMappingGraph
              steps={steps}
              selectedStepId={selectedStepId}
              laneFilters={laneFilters}
            />
          ) : (
            <Card className="bg-muted/30">
              <div className="px-6 py-5">
                <div className="text-sm font-medium">Current view: {viewMode}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  The {viewMode} visualization will render here in the next steps.
                </div>
              </div>
            </Card>
          )}
        </div>
      </ProcessMappingLayout>
    </div>
  )
}

