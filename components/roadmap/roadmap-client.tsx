"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { StepCard } from "./step-card"
import { PhaseFilter } from "./phase-filter"
import { ValuePropTable } from "./value-prop-table"
import { roadmapData, phases, type Phase, type TechnicalStep } from "@/lib/data/roadmap"
import { GitBranch, Users, Clock, AlertTriangle, Bot, Network } from "lucide-react"

export function RoadmapClient() {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set())
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(true)
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null)

  const toggleStep = (stepId: string) => {
    const newExpanded = new Set(expandedSteps)
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId)
    } else {
      newExpanded.add(stepId)
    }
    setExpandedSteps(newExpanded)
  }

  const getPhaseColor = (phase: string) => {
    return phases.find((p) => p.id === phase)?.color || "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
  }

  const filteredSteps = useMemo(() => {
    return selectedPhase ? roadmapData.filter((step) => step.phase === selectedPhase) : roadmapData
  }, [selectedPhase])

  // Parse timeline strings (e.g., "2 weeks", "1.5 weeks") to numeric values
  // parseInt handles whole numbers, parseFloat handles decimals
  const parseWeeks = (timelineStr: string): number => {
    // Extract numeric value from strings like "2 weeks" or "1.5 weeks"
    // parseFloat/parseInt automatically stops at first non-numeric character
    return Number.parseFloat(timelineStr)
  }

  // Calculate total timeline without AI tooling
  // Sum of all 16 steps: 2+2+3+4+2+4+6+3+2+3+6+3+4+2+3+8 = 57 weeks
  const totalTimelineWithoutAI = useMemo(() => {
    return roadmapData.reduce((acc, step) => {
      return acc + parseWeeks(step.timeline.withoutAI)
    }, 0)
  }, [])

  // Calculate total timeline with AI tooling (6-person team)
  // Sum of all 16 steps: 1+1+2+2.5+1.5+2.5+3+2+1+2+4+2+2.5+1+2+5 = 35 weeks
  const totalTimelineWithAI = useMemo(() => {
    return roadmapData.reduce((acc, step) => {
      return acc + parseWeeks(step.timeline.withAI)
    }, 0)
  }, [])

  // Calculate time savings and percentage improvement
  // Time saved: 57 - 35 = 22 weeks
  // Percent faster: (22 / 57) * 100 = 38.6% ≈ 39%
  // Months conversion: weeks / 4 (assuming 4 weeks per month)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Header Section */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">
                Payroll Agentic Platform Roadmap
              </h1>
              <p className="text-gray-600 dark:text-gray-400">Complete technical architecture with 16 implementation steps</p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/architecture"
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Network className="w-4 h-4" />
                Architecture
              </Link>
              <Link
                href="/agents"
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Bot className="w-4 h-4" />
                Agent Catalog
              </Link>
              <Link
                href="/process-mapping"
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <GitBranch className="w-4 h-4" />
                Process Mapping
              </Link>
              <Link
                href="/ontology"
                className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                View Ontology
              </Link>
            </div>
          </div>

          {/* Timeline Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="p-4 dark:bg-slate-800 dark:border-slate-700">
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Steps</div>
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{roadmapData.length}</div>
            </Card>
            <Card className="p-4 dark:bg-slate-800 dark:border-slate-700">
              <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Without AI Tooling</div>
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{totalTimelineWithoutAI} weeks</div>
              <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">~{Math.round(totalTimelineWithoutAI / 4)} months</div>
            </Card>
            <Card className="p-4 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700">
              <div className="text-sm text-emerald-700 dark:text-emerald-400 mb-1">With AI (6 people)</div>
              <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-300">{Math.round(totalTimelineWithAI)} weeks</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                ~{Math.round(totalTimelineWithAI / 4)} months (
                {Math.round(((totalTimelineWithoutAI - totalTimelineWithAI) / totalTimelineWithoutAI) * 100)}% faster)
              </div>
            </Card>
          </div>

          {/* Value Proposition */}
          <div className="mb-6">
            <ValuePropTable />
          </div>

          {/* Phase Filter */}
          <PhaseFilter selectedPhase={selectedPhase} onPhaseChange={setSelectedPhase} />
        </div>
      </div>

      {/* Roadmap Steps */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-4">
          {filteredSteps.map((step) => {
            const isExpanded = expandedSteps.has(step.id)
            const isSelected = selectedStep === step.id

            return (
              <StepCard
                key={step.id}
                step={step}
                isExpanded={isExpanded}
                isSelected={isSelected}
                onToggle={() => toggleStep(step.id)}
                onSelect={() => setSelectedStep(step.id)}
                getPhaseColor={getPhaseColor}
                phases={phases}
                showTechnicalDetails={showTechnicalDetails}
                roadmapData={roadmapData}
              />
            )
          })}
        </div>
      </div>

      {/* MVP Guidance */}
      <div className="max-w-7xl mx-auto px-6 pb-8">
        <Card className="p-6 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100 mb-2">Correct MVP Sequence</h3>
              <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                Build <strong>snapshot → controls → exceptions → gates</strong> first. Agents come after, because
                without deterministic controls and stable data, AI just narrates confusion with confidence.
              </p>
              <div className="text-xs text-amber-700 dark:text-amber-300">
                Steps 1-9 create the foundation. Steps 10-16 add agentic capabilities on top of reliable infrastructure.
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

