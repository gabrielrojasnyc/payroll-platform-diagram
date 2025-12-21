"use client"

import type { Phase } from "@/lib/data/roadmap"
import { phases } from "@/lib/data/roadmap"

interface PhaseFilterProps {
  selectedPhase: Phase | null
  onPhaseChange: (phase: Phase | null) => void
}

export function PhaseFilter({ selectedPhase, onPhaseChange }: PhaseFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      <button
        onClick={() => onPhaseChange(null)}
        className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
          selectedPhase === null
            ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500"
        }`}
      >
        All Phases
      </button>
      {phases.map((phase) => (
        <button
          key={phase.id}
          onClick={() => onPhaseChange(phase.id as Phase)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
            selectedPhase === phase.id
              ? phase.color
              : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
          }`}
        >
          {phase.name}
        </button>
      ))}
    </div>
  )
}

