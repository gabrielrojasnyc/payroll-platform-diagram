"use client"

import { Card } from "@/components/ui/card"
import { getIcon } from "@/lib/icons"
import type { TechnicalStep } from "@/lib/data/roadmap"
import { CheckCircle2, AlertTriangle, Clock, Info, ChevronRight, ChevronDown } from "lucide-react"

interface StepCardProps {
  step: TechnicalStep
  isExpanded: boolean
  isSelected: boolean
  onToggle: () => void
  onSelect: () => void
  getPhaseColor: (phase: string) => string
  phases: readonly { id: string; name: string }[]
  showTechnicalDetails: boolean
  roadmapData: TechnicalStep[]
}

export function StepCard({
  step,
  isExpanded,
  isSelected,
  onToggle,
  onSelect,
  getPhaseColor,
  phases,
  showTechnicalDetails,
  roadmapData,
}: StepCardProps) {
  const icon = getIcon(step.iconKey, "w-5 h-5")

  return (
    <Card
      className={`transition-all ${
        isSelected ? "ring-2 ring-slate-900 dark:ring-slate-100 shadow-lg" : "hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600"
      }`}
    >
      {/* Step Header */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => {
          onToggle()
          onSelect()
        }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <div className={`p-2 rounded-lg border ${getPhaseColor(step.phase)}`}>{icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Step {step.number}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getPhaseColor(step.phase)}`}>
                  {phases.find((p) => p.id === step.phase)?.name}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">{step.title}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">{step.description}</p>

              {/* Timeline */}
              <div className="flex gap-6 mt-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-600 dark:text-slate-400">Without AI: {step.timeline.withoutAI}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
                    With AI: {step.timeline.withAI}
                  </span>
                </div>
              </div>

              {/* Dependencies */}
              {step.dependencies.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Depends on:</span>
                  {step.dependencies.map((depId) => {
                    const depStep = roadmapData.find((s) => s.id === depId)
                    return (
                      <span
                        key={depId}
                        className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded"
                      >
                        Step {depStep?.number}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
          <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Deliverables */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Deliverables</h4>
                <ul className="space-y-1.5">
                  {step.deliverables.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Details */}
              {showTechnicalDetails && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Technical Details</h4>
                  <ul className="space-y-1.5">
                    {step.technicalDetails.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <div className="w-1 h-1 rounded-full bg-slate-400 mt-2 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Platform Impact */}
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">Platform Impact</div>
                    <div className="text-sm text-blue-800 dark:text-blue-200">{step.platformImpact}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Resources */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Required Resources</h4>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Roles</div>
                    <div className="flex flex-wrap gap-1.5">
                      {step.resources.roles.map((role, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Tooling</div>
                    <div className="flex flex-wrap gap-1.5">
                      {step.resources.tooling.map((tool, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded border border-blue-200 dark:border-blue-700"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Risks */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">Key Risks</h4>
                <ul className="space-y-1.5">
                  {step.risks.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-500 mt-0.5 flex-shrink-0" />
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

